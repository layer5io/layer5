#!/usr/bin/env node
/**
 * migrate-mdx.mjs — Gatsby MDX → Hugo Markdown converter (Workstream 1).
 *
 * Zero dependencies (Node >= 18). Safe by default: use --dry-run first.
 * Optional dependencies: ImageMagick (`magick` or non-Windows `convert`) or Python 3
 * with Pillow (`PIL`) for AVIF -> WebP raster asset transcoding.
 *
 *   node scripts/migrate-mdx.mjs --src ../src/collections --dest content --dry-run --report report.json
 *   node scripts/migrate-mdx.mjs --src ../src/collections --dest content --progress data/migration.json
 *
 * What it does
 *   1. Strips `import … from …` lines.
 *   2. Converts known JSX components to Hugo shortcodes (see COMPONENTS).
 *   3. Leaves code fences and inline code untouched.
 *   4. Rewrites front matter: redirect_from → aliases, published:false → draft:true,
 *      ./thumbnail → bundle-relative, copies ../ front-matter images into the page bundle,
 *      type/layout → content_type/gatsby_layout (Hugo reserves both), and guarantees a `slug`.
 *   4a. URLs: every page gets an explicit `url:` (trailing slash) computed like gatsby-node.js (see gatsbyRoute).
 *      Documents Gatsby builds no page for get `draft: true` (not published) or `build: {render: never}`.
 *      Members with `executive_bio` and the newest program per `programSlug` get an extra stub page.
 *      Duplicate URLs abort the run before anything is written.
 *   5. Flags anything it cannot convert with a <!-- TODO(mdx) --> marker AND a report entry,
 *      instead of silently dropping it.
 *
 * ASSUMPTION: the COMPONENTS table is based on the names listed in the migration plan.
 * Run with --dry-run against the real repo and extend the table from the "unknown" section of the report.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { createSistentCollector, sistentFrontMatter } from "./migrate-sistent.mjs";

/* ---------------------------------------------------------------- component map */
export const COMPONENTS = {
  Button: {
    shortcode: "button",
    text: true,
    alias: { to: "url", href: "url", link: "url", title: "text" },
    flagValues: { primary: ["style", "primary"], secondary: ["style", "secondary"] },
    drop: new Set(["external"]),
  },
  CTA_FullWidth: { shortcode: "cta-fullwidth" },
  Terminal: { shortcode: "terminal", paired: true, bodyAttr: "code" },
  Accordion: { shortcode: "accordion", paired: true },
  AccordionItem: { shortcode: "accordion-item", paired: true },
  Card: { shortcode: "card", paired: true },
  ChapterStyle: { shortcode: "chapter-style", paired: true },
  Link: { custom: "link" },
  BlogWrapper: { custom: "unwrap" },
  CareerWrapper: { custom: "unwrap" },
  EventWrapper: { custom: "unwrap" },
  NewsWrapper: { custom: "unwrap" },
  ProgramsWrapper: { custom: "unwrap" },
  ProjectWrapper: { custom: "unwrap" },
  ResourcesWrapper: { custom: "unwrap" },
  BookWrapper: { custom: "unwrap" },
  Code: { custom: "code" },
  CodeBlock: { custom: "code" },
  LfxLogoImage: { shortcode: "lfx-logo" },
  ThemedScaLogo: { shortcode: "themed-sca-logo" },
  JourneySection: { shortcode: "journey-section" },
  Blockquote: { shortcode: "blockquote" },
  BlockquoteAlt: { shortcode: "blockquote-alt" },
  Blog: { shortcode: "blog", paired: true },
  BufProtocol: { shortcode: "buf-protocol", paired: true },
  Callout: { shortcode: "callout", paired: true },
  Col: { shortcode: "col", paired: true, keepClass: true, alias: { className: "class" } },
  DockerExtensionCTA: { shortcode: "docker-extension-cta" },
  FAQ: { shortcode: "faq" },
  HPEbenefits: { shortcode: "case-study-benefits", paired: true },
  HPEfacts: { shortcode: "case-study-facts", paired: true },
  HPEintro: { shortcode: "case-study-intro", paired: true },
  INFORbenefits: { shortcode: "case-study-benefits", paired: true },
  INFORfacts: { shortcode: "case-study-facts", paired: true },
  INFORintro: { shortcode: "case-study-intro", paired: true },
  InlineQuotes: { shortcode: "inline-quotes" },
  // exprAttrs: JSX expression props the custom converter reads or drops itself, so they neither warn nor block conversion
  Grid2: { custom: "grid", exprAttrs: new Set(["size", "spacing", "style"]) },
  CommonForm: { custom: "common-form", exprAttrs: new Set(["submit_body"]) },
  ContentForm: { shortcode: "content-form" },
  LfxPageNav: { custom: "lfx-page-nav" },
  MeetTheMaintainer: { shortcode: "meet-the-maintainer", paired: true },
  MeetTheMeshMate: { shortcode: "meet-the-meshmate", paired: true },
  MeshkitMesheryAdapterLib: { shortcode: "meshkit-meshery-adapter-lib", paired: true },
  // @layer5/meshery-design-embed: embedId/embedScriptSrc → embed_id/embed_script_src (static fallback until the P4-07 island)
  MesheryDesignEmbed: { shortcode: "meshery-embed" },
  PerfbytesPodcast: { shortcode: "perfbytes-podcast", paired: true },
  PlaygroundCTA: { shortcode: "playground-cta" },
  PositionApply: { shortcode: "position-apply" },
  Row: { shortcode: "row", paired: true, keepClass: true, alias: { className: "class" } },
  Table: { shortcode: "patterns-table" },
  TCSbenefits: { shortcode: "case-study-benefits", paired: true },
  TCSfacts: { shortcode: "case-study-facts", paired: true },
  TCSintro: { shortcode: "case-study-intro", paired: true },
};
const COLLECTION_EXCLUDED_COMPONENTS = {
  sistent: new Set([
    "Button", "CTA_FullWidth", "Terminal", "Accordion", "AccordionItem", "Card", "Link", "Code",
    "BlogWrapper", "CareerWrapper", "EventWrapper", "NewsWrapper",
    "ProgramsWrapper", "ProjectWrapper", "ResourcesWrapper", "BookWrapper",
    "Blockquote", "BlockquoteAlt", "Callout", "InlineQuotes",
    "Col", "LfxPageNav", "PositionApply", "Row",
    "LfxLogoImage", "ThemedScaLogo", "JourneySection",
    "Grid2", "CommonForm", "ContentForm",
    "Blog", "BufProtocol", "DockerExtensionCTA", "FAQ", "HPEbenefits", "HPEfacts", "HPEintro",
    "INFORbenefits", "INFORfacts", "INFORintro", "MeetTheMaintainer", "MeetTheMeshMate",
    "MeshkitMesheryAdapterLib", "MesheryDesignEmbed", "PerfbytesPodcast", "PlaygroundCTA", "Table",
    "TCSbenefits", "TCSfacts", "TCSintro",
  ]),
};
const HTML_ATTR_RENAMES = {
  className: "class",
  frameBorder: "frameborder",
  htmlFor: "for",
  marginHeight: "marginheight",
  marginWidth: "marginwidth",
  colSpan: "colspan",
};
const DROP_ATTRS = new Set(["className", "class", "style", "key", "ref"]);

/** Resolve a component mapping for the active collection. */
export function resolveComponentSpec(name, collection = "") {
  if (collection && COLLECTION_EXCLUDED_COMPONENTS[collection]?.has(name)) return null;
  return COMPONENTS[name] || null;
}

/* ---------------------------------------------------------------- tag scanner */
const isWs = (c) => c === " " || c === "\n" || c === "\t" || c === "\r";
const isTagWs = (c) => isWs(c) || c === "\u200B";
const cleanAttrVal = (v) => v.replace(/\u200B/g, "");

/** Parse an opening tag starting at text[start] === '<'. Returns null if malformed. */
export function parseOpenTag(text, start) {
  let i = start + 1;
  const nm = /^[A-Za-z_][\w.-]*/.exec(text.slice(i));
  if (!nm) return null;
  const name = nm[0];
  i += name.length;
  const attrs = [];
  const problems = [];
  while (i < text.length) {
    while (isTagWs(text[i])) i++;
    if (text.startsWith("/>", i)) return { name, attrs, problems, end: i + 2, selfClosing: true };
    if (text[i] === ">") return { name, attrs, problems, end: i + 1, selfClosing: false };
    if (text[i] === "{") { // {...spread}
      const [raw, next] = readBraces(text, i);
      problems.push(`spread/expression attribute ${raw.slice(0, 40)}`);
      i = next; continue;
    }
    const an = /^[\w$:.-]+/.exec(text.slice(i));
    if (!an) return null;
    const key = an[0]; i += key.length;
    while (isTagWs(text[i])) i++;
    if (text[i] !== "=") {
      attrs.push({ key, value: "true", literal: true }); continue;
    }
    i++; while (isTagWs(text[i])) i++;
    if (text[i] === "\"" || text[i] === "'") {
      const q = text[i]; const j = text.indexOf(q, i + 1);
      if (j === -1) return null;
      attrs.push({ key, value: cleanAttrVal(text.slice(i + 1, j)), literal: true }); i = j + 1;
    } else if (text[i] === "{") {
      const [raw, next] = readBraces(text, i);
      const inner = raw.slice(1, -1).trim();
      const str = /^(["'`])([\s\S]*)\1$/.exec(inner);
      const arr = /^\[\s*(["'])([^"']*)\1\s*\]$/.exec(inner);
      if (str && !(str[1] === "`" && str[2].includes("${"))) attrs.push({ key, value: cleanAttrVal(str[2]), literal: true });
      else if (arr) attrs.push({ key, value: cleanAttrVal(arr[2]), literal: true });
      else if (/^(-?\d+(\.\d+)?|true|false)$/.test(inner)) attrs.push({ key, value: inner, literal: true });
      else {
        const stripped = inner
          .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "")
          .replace(/\b(true|false|null)\b/g, "")
          .replace(/-?\d+(\.\d+)?/g, "")
          .replace(/\b[a-zA-Z_$][\w$]*\s*:/g, "")
          .replace(/\s+/g, "");
        if (!/^\[\s*["'`]/.test(inner) && /^[{}[\],]*$/.test(stripped)) {
          attrs.push({ key, value: inner, literal: true });
        } else {
          attrs.push({ key, value: inner, literal: false });
          if (key !== "key" && key !== "ref") problems.push(`non-literal expression for "${key}"`);
        }
      }
      i = next;
    } else return null;
  }
  return null;
}

/** Read a balanced {...} block (string-aware). Returns [rawIncludingBraces, indexAfter]. */
function readBraces(text, i) {
  let depth = 0, q = null;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (q) {
      if (c === "\\") j++; else if (c === q) q = null; continue;
    }
    if (c === "\"" || c === "'" || c === "`") q = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return [text.slice(i, j + 1), j + 1];
  }
  return [text.slice(i), text.length];
}

/** Find the matching </Name> for an open tag whose body starts at `from`. */
function findClose(text, from, name) {
  let depth = 1, i = from;
  const open = new RegExp(`<${name}(?![\\w.])`, "g");
  const close = `</${name}>`;
  while (i < text.length) {
    open.lastIndex = i;
    const o = open.exec(text);
    const c = text.indexOf(close, i);
    if (c === -1) return null;
    if (o && o.index < c) {
      const t = parseOpenTag(text, o.index);
      if (!t) return null;
      if (!t.selfClosing) depth++;
      i = t.end;
    } else {
      if (--depth === 0) return { start: c, end: c + close.length };
      i = c + close.length;
    }
  }
  return null;
}

/* ---------------------------------------------------------------- shortcode formatting */
const snake = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/-/g, "_").toLowerCase();

function fmtValue(v) {
  const flat = v.replace(/\s*\n\s*/g, " ").trim();
  if (!flat.includes("\"")) return `"${flat}"`;
  if (!flat.includes("`")) return `\`${flat}\``;
  return `"${flat.replace(/"/g, "&quot;")}"`;
}

function buildShortcode(spec, tag, children, ctx, rawTag = "") {
  const attrs = new Map();
  let externalTrue = false;
  for (const a of tag.attrs) {
    const baseKey = a.key.startsWith("$") ? a.key.slice(1) : a.key;
    if (baseKey === "external" && a.value === "true") externalTrue = true;
    const isClassAttr = a.key === "className" || a.key === "class";
    if ((!spec.keepClass || !isClassAttr) && (DROP_ATTRS.has(a.key) || DROP_ATTRS.has(baseKey) || spec.drop?.has(a.key) || spec.drop?.has(baseKey))) {
      ctx.count("droppedAttrs");
      continue;
    }
    const flagEntry = spec.flagValues?.[baseKey];
    if (flagEntry) {
      if (a.value !== "false") attrs.set(flagEntry[0], flagEntry[1]);
      continue;
    }
    const key = spec.alias?.[a.key] ?? spec.alias?.[baseKey] ?? snake(baseKey);
    if (baseKey === "title" && key === "text" && attrs.has("text")) continue;
    attrs.set(key, a.value);
  }
  if (externalTrue) {
    const resolvedUrl = (attrs.get("url") ?? "").trim();
    if (resolvedUrl && !/^https?:\/\//i.test(resolvedUrl)) {
      const loc = ctx.file ? `${ctx.file}: ` : "";
      const tagSnippet = rawTag.replace(/\s+/g, " ").trim() || `<${tag.name}>`;
      ctx.warn(`${loc}<${tag.name}> has external="true" on non-http(s) URL "${resolvedUrl}" (${tagSnippet}); review manually`);
    }
  }
  let body = children?.trim() ?? "";
  if (spec.bodyAttr && attrs.has(spec.bodyAttr)) {
    body = attrs.get(spec.bodyAttr); attrs.delete(spec.bodyAttr);
  }
  if (spec.text && body && !attrs.has("text")) {
    attrs.set("text", body.replace(/\s+/g, " ")); body = "";
  }
  const attrStr = [...attrs].map(([k, v]) => `${k}=${fmtValue(v)}`).join(" ");
  const open = `{{< ${spec.shortcode}${attrStr ? " " + attrStr : ""} >}}`;
  if (spec.paired || body) {
    if (!spec.paired && body) ctx.warn(`<${tag.name}> had children; emitted paired shortcode — make sure layouts/shortcodes/${spec.shortcode}.html uses .Inner`);
    return `${open}\n${body}\n{{< /${spec.shortcode} >}}`;
  }
  return open;
}

/** Normalize a <Link to="..."> URL or return null if bare-relative. */
function normalizeLinkUrl(raw) {
  const u = raw.trim();
  if (u === "newcomer") return "/newcomers/";
  if (/^https?:\/\/layer5\.io(?=[/?#]|$)/i.test(u)) {
    const rest = u.replace(/^https?:\/\/layer5\.io/i, "");
    if (!rest) return "/";
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  if (
    u.startsWith("/") ||
    u.startsWith("#") ||
    u.startsWith("./") ||
    ((u.startsWith("../") || !u.includes("/")) && /\.(pdf|png|jpe?g|webp|avif|svg|gif|ico|zip|gz|tar|mp4|webm)$/i.test(u)) ||
    /^(?:https?:|mailto:|tel:)/i.test(u)
  ) {
    return u;
  }
  return null;
}

function convertLink(tag, children, ctx, rawTag, rawFull) {
  const loc = ctx.file ? `${ctx.file}: ` : "";
  const tagSnippet = rawTag.replace(/\s+/g, " ").trim() || "<Link>";
  const toAttr = tag.attrs.find((a) => a.key === "to");
  if (!toAttr) {
    ctx.warn(`${loc}<Link> missing "to" attribute (${tagSnippet}); left as-is`);
    return rawFull;
  }
  if (!toAttr.literal) {
    return rawFull;
  }
  const url = normalizeLinkUrl(toAttr.value);
  if (url === null) {
    ctx.warn(`${loc}<Link> has bare-relative "to" value "${toAttr.value}" (${tagSnippet}); review manually`);
    return rawFull;
  }
  const classAttr = tag.attrs.find((a) => a.key === "className" || a.key === "class");
  const targetAttr = tag.attrs.find((a) => a.key === "target");
  const relAttr = tag.attrs.find((a) => a.key === "rel");
  const hasRichChild = /<[A-Za-z!/]|{{[<%]/.test(children);
  if (!classAttr && !targetAttr && !relAttr && !hasRichChild) {
    const label = children.replace(/\s+/g, " ").trim();
    const mdUrl = /[\s()]/.test(url) ? `<${url}>` : url;
    return `[${label}](${mdUrl})`;
  }
  const parts = [`to=${fmtValue(url)}`];
  if (classAttr && classAttr.value.trim()) parts.push(`class=${fmtValue(classAttr.value)}`);
  if (targetAttr && targetAttr.value.trim()) parts.push(`target=${fmtValue(targetAttr.value)}`);
  if (relAttr && relAttr.value.trim()) parts.push(`rel=${fmtValue(relAttr.value)}`);
  return `{{< link ${parts.join(" ")} >}}${children.trim()}{{< /link >}}`;
}

function convertCode(tag, ctx, rawTag, rawFull) {
  const loc = ctx.file ? `${ctx.file}: ` : "";
  const tagSnippet = rawTag.replace(/\s+/g, " ").trim() || `<${tag.name}>`;
  const codeAttr = tag.attrs.find((a) => a.key === "codeString" || a.key === "code");
  if (!codeAttr) {
    ctx.warn(`${loc}<${tag.name}> missing "codeString" attribute (${tagSnippet}); left as-is`);
    return rawFull;
  }
  if (!codeAttr.literal) {
    return rawFull;
  }
  const langAttr = tag.attrs.find((a) => a.key === "language");
  const lang = (langAttr?.literal ? langAttr.value.trim() : "") || (tag.name === "CodeBlock" ? "jsx" : "text");
  const codeBody = codeAttr.value.replace(/\\`/g, "`").replace(/\r\n/g, "\n").replace(/^\n/, "").replace(/\n$/, "");
  const backtickRuns = codeBody.match(/`+/g) || [];
  const maxRun = backtickRuns.reduce((m, s) => Math.max(m, s.length), 0);
  const fence = "`".repeat(Math.max(3, maxRun + 1));
  return `${fence}${lang}\n${codeBody}\n${fence}`;
}

export function recordImports(text) {
  const imports = new Map();
  const importRe = /^import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"][ \t]*;?[ \t]*$/gm;
  let m;
  while ((m = importRe.exec(text)) !== null) {
    const clause = m[1].trim();
    const importPath = m[2].trim();
    const defaultMatch = /^([\w$]+)(?:\s*,\s*[\s\S]+)?$/.exec(clause);
    if (defaultMatch && !clause.startsWith("{") && !clause.startsWith("*")) {
      imports.set(defaultMatch[1], importPath);
    }
    const nsMatch = /\*\s+as\s+([\w$]+)/.exec(clause);
    if (nsMatch) {
      imports.set(nsMatch[1], importPath);
    }
    const namedMatch = /\{([\s\S]*?)\}/.exec(clause);
    if (namedMatch) {
      const parts = namedMatch[1].split(",");
      for (const p of parts) {
        const item = p.trim();
        if (!item) continue;
        const aliasMatch = /^([\w$]+)\s+as\s+([\w$]+)$/.exec(item);
        if (aliasMatch) {
          imports.set(aliasMatch[2], importPath);
        } else if (/^[\w$]+$/.test(item)) {
          imports.set(item, importPath);
        }
      }
    }
  }
  return imports;
}

// /static/... paths live in the repository-root static/ directory. Resolve them
// against the repo root (derived from this file's location), never against
// process.cwd(): the tooling runs from hugo/ in CI and in the documented
// invocation (node scripts/migrate-mdx.mjs ...), where a bare path.resolve
// would look for hugo/static/... and wrongly report the asset unresolvable.
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function checkAssetResolvable(importPath, ctx = {}) {
  if (ctx.dir) {
    if (ctx.renames) {
      for (const [oldRel, newRel] of Object.entries(ctx.renames)) {
        if (newRel === importPath || `./${newRel}` === importPath) {
          if (fs.existsSync(path.resolve(ctx.dir, oldRel))) return true;
        }
      }
    }
    const target = importPath.startsWith("/static/")
      ? path.resolve(REPO_ROOT, importPath.slice(1))
      : importPath.startsWith("/")
        ? path.resolve(REPO_ROOT, "static", importPath.slice(1))
        : path.resolve(ctx.dir, importPath);
    return fs.existsSync(target);
  }
  if (ctx.file) {
    const docDir = path.dirname(ctx.file);
    const target = importPath.startsWith("/static/")
      ? path.resolve(REPO_ROOT, importPath.slice(1))
      : importPath.startsWith("/")
        ? path.resolve(REPO_ROOT, "static", importPath.slice(1))
        : path.resolve("src/collections", docDir, importPath);
    if (fs.existsSync(target)) return true;
  }
  return /\.(png|jpe?g|webp|avif|svg|gif|pdf|ico|mp4|webm)$/i.test(importPath);
}

function resolveImportedAssetAttr(a, ctx, tagName) {
  if (a.literal) return false;
  const varName = a.value;
  const impPath = ctx.imports?.get(varName);
  if (impPath && checkAssetResolvable(impPath, ctx)) {
    if (ctx.collection !== "sistent" && impPath.startsWith("/static/")) {
      a.value = impPath.slice("/static".length);
      a.literal = true;
      return true;
    }
    const bundledName = (ctx.bundle && ctx.collection !== "sistent" && (impPath.startsWith("../") || (ctx.collection === "content-learn" && impPath.startsWith("/"))))
      ? ctx.bundle(impPath)
      : null;
    if (bundledName) {
      a.value = ctx.collection === "content-learn" ? bundledName : `./${bundledName}`;
      a.literal = true;
      return true;
    } else {
      a.value = impPath;
      a.literal = true;
      if (impPath.startsWith("../") || impPath.startsWith("/")) {
        ctx.warn(`<${tagName}>: "${impPath}" is outside the page bundle — move it next to index.md`);
      }
      return true;
    }
  }
  return false;
}

const UNITLESS_CSS_PROPS = new Set([
  "animation-iteration-count",
  "border-image-outset",
  "border-image-slice",
  "border-image-width",
  "box-flex",
  "box-flex-group",
  "box-ordinal-group",
  "column-count",
  "columns",
  "flex",
  "flex-grow",
  "flex-positive",
  "flex-shrink",
  "flex-negative",
  "flex-order",
  "grid-row",
  "grid-row-end",
  "grid-row-span",
  "grid-row-start",
  "grid-column",
  "grid-column-end",
  "grid-column-span",
  "grid-column-start",
  "font-weight",
  "line-clamp",
  "line-height",
  "opacity",
  "order",
  "orphans",
  "tab-size",
  "widows",
  "z-index",
  "zoom",
  "fill-opacity",
  "flood-opacity",
  "stop-opacity",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-miterlimit",
  "stroke-opacity",
  "stroke-width",
]);

function jsxStyleToCss(val) {
  const trimmed = val.replace(/^\{|\}$/g, "").trim();
  if (!trimmed) return null;
  const propRe = /([\w-]+)\s*:\s*(?:["']([^"']*)["']|(-?\d+(?:\.\d+)?))/g;
  const props = [];
  let m;
  let lastIndex = 0;
  while ((m = propRe.exec(trimmed)) !== null) {
    if (trimmed.slice(lastIndex, m.index).replace(/[\s,]/g, "")) return null;
    const k = m[1].replace(/([A-Z])/g, "-$1").toLowerCase();
    const v = m[2] !== undefined ? m[2] : (UNITLESS_CSS_PROPS.has(k) || m[3] === "0" ? m[3] : `${m[3]}px`);
    props.push(`${k}: ${v}`);
    lastIndex = propRe.lastIndex;
  }
  if (trimmed.slice(lastIndex).replace(/[\s,]/g, "") || !props.length) return null;
  return props.join("; ");
}

const GRID_BREAKPOINTS = new Set(["xs", "sm", "md", "lg", "xl"]);

/** Parse a Grid2 size expression such as `{ xs: 12, md: 6 }` into [breakpoint, columns] pairs, or null. */
function parseGridSize(expr) {
  const obj = /^\{([\s\S]*)\}$/.exec(expr.trim());
  if (!obj) return null;
  const pairs = obj[1].split(",").map((s) => s.trim()).filter(Boolean).map((s) => /^(\w+)\s*:\s*(\d+)$/.exec(s));
  if (!pairs.length || pairs.some((m) => !m || !GRID_BREAKPOINTS.has(m[1]))) return null;
  return pairs.map(([, bp, n]) => [bp, n]);
}

/** <Grid2 container spacing={2}> becomes {{< grid >}}, <Grid2 size={…}> becomes {{< grid-item >}}. */
function convertGrid(tag, children, ctx, rawFull) {
  const container = tag.attrs.some((a) => a.key === "container" && a.value !== "false");
  const params = [];
  for (const a of tag.attrs) {
    if (a.key === "container" || DROP_ATTRS.has(a.key)) continue;
    const sizes = !container && a.key === "size" && (/^\d+$/.test(a.value) ? [["xs", a.value]] : parseGridSize(a.value));
    if (sizes) params.push(...sizes);
    else if (container && a.key === "spacing" && a.literal && /^\d+(\.\d+)?$/.test(a.value)) params.push(["spacing", a.value]);
    else {
      const braced = !a.literal || a.value.startsWith("{");
      ctx.warn(`<Grid2>: unsupported ${a.key}=${braced ? `{${a.value}}` : `"${a.value}"`}; left as-is`);
      return rawFull;
    }
  }
  const { text } = dedentWrapperBody(children);
  const shortcode = container ? "grid" : "grid-item";
  const attrStr = params.map(([k, v]) => ` ${k}=${fmtValue(v)}`).join("");
  return `{{< ${shortcode}${attrStr} >}}\n${text}\n{{< /${shortcode} >}}`;
}

/** Text of a JSX fragment like <>Take a{" "}<a href="…">path</a>.</>, or null if it holds other expressions. */
function jsxFragmentText(expr) {
  const m = /^<>([\s\S]*)<\/>$/.exec(expr.trim());
  if (!m) return null;
  const text = m[1].replace(/\{\s*(["'])\s*\1\s*\}/g, " ");
  return /[{}]/.test(text) ? null : text.replace(/\s+/g, " ").trim();
}

/** <CommonForm …> becomes a paired {{< common-form >}} whose body is the submit_body shown after submitting. */
function convertCommonForm(tag, ctx, rawTag, rawFull) {
  const bodyAttr = tag.attrs.find((a) => a.key === "submit_body");
  const body = !bodyAttr ? "" : bodyAttr.literal ? bodyAttr.value : jsxFragmentText(bodyAttr.value);
  if (body === null) {
    ctx.warn("<CommonForm>: submit_body is not text or a <>…</> fragment; left as-is");
    return rawFull;
  }
  const rest = { ...tag, attrs: tag.attrs.filter((a) => a !== bodyAttr) };
  return buildShortcode({ shortcode: "common-form", paired: true }, rest, body, ctx, rawTag);
}

function convertLfxPageNav(tag, ctx, rawTag, rawFull) {
  const loc = ctx.file ? `${ctx.file}: ` : "";
  const tagSnippet = rawTag.replace(/\s+/g, " ").trim() || "<LfxPageNav>";
  const itemsAttr = tag.attrs.find((a) => a.key === "items");
  if (!itemsAttr) {
    ctx.warn(`${loc}<LfxPageNav> missing "items" attribute (${tagSnippet}); left as-is`);
    return rawFull;
  }
  const itemRegex = /\{\s*href:\s*["']([^"']+)["'],\s*label:\s*["']([^"']+)["']\s*\}/g;
  const items = [];
  let m;
  while ((m = itemRegex.exec(itemsAttr.value)) !== null) {
    items.push({ href: m[1], label: m[2] });
  }
  if (!items.length) {
    ctx.warn(`${loc}<LfxPageNav> unparseable "items" attribute (${tagSnippet}); left as-is`);
    return rawFull;
  }
  const lines = items.map((it) => `- [${it.label}](${it.href})`).join("\n");
  return `{{< lfx-page-nav >}}\n${lines}\n{{< /lfx-page-nav >}}`;
}

/**
 * A YouTube embed (<iframe src="https://www.youtube.com/embed/<id>">) becomes the {{< video >}} facade shortcode
 * (local thumbnail, YouTube player on click). Size and placement attributes carry over; the player attributes don't.
 * Returns null (iframe left as-is) for other iframes, non-literal attributes, or an iframe with content.
 */
const YOUTUBE_EMBED = /^(?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})(?:\?([^#]*))?/;
function convertYouTubeIframe(tag, text, ctx) {
  const id = YOUTUBE_EMBED.exec(tag.attrs.find((a) => a.key === "src" && a.literal)?.value ?? "");
  if (!id || tag.problems.length) return null;
  let end = tag.end;
  if (!tag.selfClosing) {
    const c = findClose(text, tag.end, "iframe");
    if (!c || text.slice(tag.end, c.start).trim()) return null;
    end = c.end;
  }
  const params = [["id", id[1]]];
  const start = /(?:^|&)(?:start|t)=(\d+)/.exec(id[2] ?? "");
  if (start) params.push(["start", start[1]]);
  const seen = new Set();
  for (const a of tag.attrs) {
    const key = a.key === "className" ? "class" : a.key;
    if (!["title", "width", "height", "class", "style"].includes(key) || seen.has(key)) continue;
    let value = a.value;
    if (key === "style" && !a.literal) return null;
    if (key === "style" && value.startsWith("{")) value = jsxStyleToCss(value);
    if (!value) return null;
    seen.add(key);
    params.push([key, value]);
  }
  ctx.count("youtubeFacades");
  return { shortcode: `{{< video ${params.map(([k, v]) => `${k}=${fmtValue(v)}`).join(" ")} >}}`, end };
}

/* ---------------------------------------------------------------- body conversion */
function convertSegment(text, ctx) {
  let out = "", i = 0;
  const re = /<([A-Za-z][\w.-]*)(?![\w.-])/g;
  while (true) {
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) {
      out += text.slice(i); break;
    }
    out += text.slice(i, m.index);
    const name = m[1];
    const tag = parseOpenTag(text, m.index);
    if (!tag) {
      if (name[0] === name[0].toUpperCase()) ctx.warn(`could not parse <${name}> tag; left as-is`);
      out += "<";
      i = m.index + 1;
      continue;
    }

    const isHtml = name[0] === name[0].toLowerCase();
    if (isHtml && name === "iframe" && ctx.collection !== "sistent") {
      const video = convertYouTubeIframe(tag, text, ctx);
      if (video) {
        out += video.shortcode; i = video.end; continue;
      }
    }
    if (isHtml) {
      let tagChanged = false;
      // let hasUnresolved = false;
      for (const a of tag.attrs) {
        if (ctx.collection !== "sistent" && Object.hasOwn(HTML_ATTR_RENAMES, a.key)) {
          a.key = HTML_ATTR_RENAMES[a.key];
          tagChanged = true;
        }
        if (a.key === "style" && a.value.startsWith("{")) {
          const css = jsxStyleToCss(a.value);
          if (css) {
            a.value = css;
            a.literal = true;
            tagChanged = true;
            continue;
          } else {
            // hasUnresolved = true;
            ctx.warn(`non-literal expression for "style" on <${name}>`);
            continue;
          }
        }
        if (!a.literal) {
          if (resolveImportedAssetAttr(a, ctx, name)) {
            tagChanged = true;
          } else {
            // hasUnresolved = true;
            ctx.warn(`non-literal expression for "${a.key}" on <${name}>`);
          }
        } else if (ctx.collection !== "sistent" && (a.key === "src" || a.key === "href")) {
          const trimmed = a.value.trim();
          if (trimmed !== a.value) {
            a.value = trimmed;
            tagChanged = true;
          }
          if (a.value.startsWith("../")) {
            const bundled = ctx.bundle?.(a.value);
            if (bundled) {
              a.value = `./${bundled}`;
              tagChanged = true;
            } else {
              ctx.warn(`<${name}>: "${a.value}" is outside the page bundle — move it next to index.md`);
            }
          } else if (a.value.startsWith("/static/")) {
            a.value = a.value.slice("/static".length);
            tagChanged = true;
          } else if (a.value.startsWith("/assets/") || a.value.startsWith("/src/")) {
            ctx.warn(`<${name}>: "${a.value}" is outside the page bundle — move it next to index.md`);
          } else if (name === "img" && a.key === "src" && a.value.startsWith("/") && ctx.dir && ctx.file) {
            const relDir = `/${path.dirname(ctx.file).replace(/\\/g, "/")}/`;
            if (a.value.startsWith(relDir)) {
              const localName = a.value.slice(relDir.length);
              if (localName && !localName.includes("/")) {
                if (fs.existsSync(path.join(ctx.dir, localName))) {
                  a.value = `./${localName}`;
                  tagChanged = true;
                } else {
                  ctx.warn(`<${name}>: "${a.value}" is missing from the page bundle`);
                }
              }
            }
          }
        }
      }

      const spreadProblems = tag.problems.filter((p) => p.startsWith("spread/expression attribute"));
      if (spreadProblems.length) spreadProblems.forEach((p) => ctx.warn(`<${name}>: ${p}`));
      if (tagChanged && !spreadProblems.length) {
        const attrParts = [];
        for (const a of tag.attrs) {
          attrParts.push(a.literal ? `${a.key}="${a.value.replace(/"/g, "&quot;")}"` : `${a.key}={${a.value}}`);
        }
        const rendered = `<${name}${attrParts.length ? " " + attrParts.join(" ") : ""}${tag.selfClosing ? " />" : ">"}`;
        out += closeNonVoid(rendered, name, tag);
        i = tag.end;
        continue;
      }

      out += closeNonVoid(text.slice(m.index, tag.end), name, tag);
      i = tag.end;
      continue;
    }

    // Component tag (uppercase)
    for (const a of tag.attrs) {
      if (!a.literal) {
        if (resolveImportedAssetAttr(a, ctx, name)) {
          tag.problems = tag.problems.filter((p) => !p.includes(`non-literal expression for "${a.key}"`));
        }
      } else if (ctx.collection !== "sistent" && /^(?:image|src|img|thumbnail|icon|to|url|\$url|href)$/i.test(a.key)) {
        if (a.value.startsWith("/static/")) {
          a.value = a.value.slice("/static".length);
        } else if (/^(?:image|src|img|thumbnail|icon)$/i.test(a.key)) {
          if (a.value.startsWith("../")) {
            const bundled = ctx.bundle?.(a.value);
            if (bundled) {
              a.value = `./${bundled}`;
            } else {
              ctx.warn(`<${name}>: "${a.value}" is outside the page bundle — move it next to index.md`);
            }
          } else if (a.value.startsWith("/assets/") || a.value.startsWith("/src/")) {
            ctx.warn(`<${name}>: "${a.value}" is outside the page bundle — move it next to index.md`);
          }
        }
      }
    }

    const spec = resolveComponentSpec(name, ctx.collection);
    if (!spec) {
      ctx.unknown(name);
      const marker = `<!-- TODO(mdx): unconverted component <${name}> -->\n`;
      const prev = /\u0000(\d+)\u0000\n$/.exec(out); // marker already there from an earlier run?
      if (!(prev && ctx.masked?.[+prev[1]] === marker.trim())) out += marker;
      out += text.slice(m.index, tag.end); i = tag.end; continue;
    }
    if (spec.custom === "unwrap") {
      out += text.slice(m.index, tag.end); i = tag.end; continue;
    }

    const isAttrDropped = (k) => (!spec.keepClass || (k !== "className" && k !== "class")) && (DROP_ATTRS.has(k) || spec.drop?.has(k));
    const hasUnresolvedNonLiteral = tag.attrs.some(
      (a) => !a.literal && !isAttrDropped(a.key) && a.key !== "key" && a.key !== "ref" && !spec.exprAttrs?.has(a.key)
    );
    if (hasUnresolvedNonLiteral) {
      tag.problems.forEach((p) => ctx.warn(`<${name}>: ${p}`));
      let end = tag.end;
      if (!tag.selfClosing) {
        const c = findClose(text, tag.end, name);
        if (c) end = c.end;
      }
      out += text.slice(m.index, end);
      i = end;
      continue;
    }
    tag.problems
      .filter((p) => !spec.exprAttrs?.has(/^non-literal expression for "(.+)"$/.exec(p)?.[1]))
      .forEach((p) => ctx.warn(`<${name}>: ${p}`));
    const countsBefore = ctx.snapshotComponents();
    let children = "", end = tag.end;
    if (!tag.selfClosing) {
      const c = findClose(text, tag.end, name);
      if (!c) {
        ctx.warn(`<${name}> has no closing tag; left as-is`); out += text.slice(m.index, tag.end); i = tag.end; continue;
      }
      children = convertSegment(text.slice(tag.end, c.start), ctx);
      end = c.end;
    }
    const rawFull = text.slice(m.index, end);
    // a wrapper left as-is also discards the inner conversions, so their counts go too
    const countIfConverted = (converted) => {
      if (converted !== rawFull) ctx.component(name); else ctx.restoreComponents(countsBefore);
      return converted;
    };
    if (spec.custom !== "grid" && spec.custom !== "common-form") ctx.component(name);
    if (spec.custom === "link") {
      out += convertLink(tag, children, ctx, text.slice(m.index, tag.end), text.slice(m.index, end));
    } else if (spec.custom === "code") {
      out += convertCode(tag, ctx, text.slice(m.index, tag.end), text.slice(m.index, end));
    } else if (spec.custom === "grid") {
      out += countIfConverted(convertGrid(tag, children, ctx, rawFull));
    } else if (spec.custom === "common-form") {
      out += countIfConverted(convertCommonForm(tag, ctx, text.slice(m.index, tag.end), rawFull));
    } else if (spec.custom === "lfx-page-nav") {
      out += convertLfxPageNav(tag, ctx, text.slice(m.index, tag.end), text.slice(m.index, end));
    } else {
      out += buildShortcode(spec, tag, children, ctx, text.slice(m.index, tag.end));
    }
    i = end;
  }
  return out;
}

/** Dedent a wrapper body by its common non-empty indent, never modifying fenced code blocks. */
function dedentWrapperBody(inner) {
  const trimmed = inner.replace(/^(?:[ \t]*\n)+/, "").replace(/(?:\n[ \t]*)+$/, "");
  if (!trimmed) return { text: "" };
  const lines = trimmed.split("\n");
  const inFenceFlags = new Array(lines.length).fill(false);
  let fenceChar = null;
  let fenceLen = 0;
  for (let idx = 0; idx < lines.length; idx++) {
    const f = /^\s*(```+|~~~+)/.exec(lines[idx]);
    if (f && !fenceChar) {
      fenceChar = f[1][0]; fenceLen = f[1].length; inFenceFlags[idx] = true;
    } else if (f && fenceChar && f[1][0] === fenceChar && f[1].length >= fenceLen) {
      inFenceFlags[idx] = true; fenceChar = null;
    } else if (fenceChar) {
      inFenceFlags[idx] = true;
    }
  }
  let minIndent = Infinity;
  for (let idx = 0; idx < lines.length; idx++) {
    if (inFenceFlags[idx] || !lines[idx].trim()) continue;
    const m = /^( +)/.exec(lines[idx]);
    const indent = m ? m[1].length : 0;
    if (indent < minIndent) minIndent = indent;
  }
  const dedentedLines = (!Number.isFinite(minIndent) || minIndent === 0)
    ? lines
    : lines.map((line, idx) => (inFenceFlags[idx] || !line.trim() ? line : line.slice(minIndent)));
  // In MDX v3, 4+ space indentation inside JSX wrappers is JSX/HTML/list indentation, not an indented code block.
  // Clamp non-fenced 4+ space lines (0 spaces for HTML/JSX tags, 2 spaces for list items and continuation prose) so unwrapping never creates <pre><code> blocks or splits list continuations.
  const normalizedLines = dedentedLines.map((line, idx) => {
    if (inFenceFlags[idx] || !/^ {4,}/.test(line)) return line;
    if (/^ {4,}</.test(line)) return line.replace(/^ +/, "");
    return "  " + line.replace(/^ +/, "");
  });
  return { text: normalizedLines.join("\n") };
}

/** Unwrap collection wrapper tags (e.g. <BlogWrapper>...</BlogWrapper>) outside fenced code blocks. */
function unwrapCollectionWrappers(body, ctx) {
  const chunks = splitCodeFenceChunks(body);
  const maskedFences = [];
  const joined = chunks.map((c) => (c.code ? `\u0000WRAP_FENCE_${maskedFences.push(c.text) - 1}\u0000` : c.text)).join("\n");
  let out = "", i = 0;
  const re = /<([A-Z][\w.]*)(?![\w.])/g;
  while (true) {
    re.lastIndex = i;
    const m = re.exec(joined);
    if (!m) {
      out += joined.slice(i); break;
    }
    const name = m[1];
    const spec = resolveComponentSpec(name, ctx.collection);
    if (spec?.custom !== "unwrap") {
      out += joined.slice(i, m.index + 1);
      i = m.index + 1;
      continue;
    }
    const tag = parseOpenTag(joined, m.index);
    if (!tag || tag.selfClosing) {
      out += joined.slice(i, m.index + 1);
      i = m.index + 1;
      continue;
    }
    const c = findClose(joined, tag.end, name);
    if (!c) {
      ctx.warn(`<${name}> has no closing tag; left as-is`);
      out += joined.slice(i, tag.end);
      i = tag.end;
      continue;
    }
    const rawInner = joined.slice(tag.end, c.start).replace(/\u0000WRAP_FENCE_(\d+)\u0000/g, (_, n) => maskedFences[+n]);
    const { text: dedentedText } = dedentWrapperBody(rawInner);
    ctx.component(name);
    out += joined.slice(i, m.index) + dedentedText;
    i = c.end;
  }
  return out.replace(/\u0000WRAP_FENCE_(\d+)\u0000/g, (_, n) => maskedFences[+n]);
}

/** Strip `export const ...;` statements deterministically outside code fences. */
export function stripExportConst(text, ctx) {
  let out = "";
  let i = 0;
  const re = /^[ \t]*export\s+const\s+/gm;
  while (true) {
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) {
      out += text.slice(i); break;
    }
    out += text.slice(i, m.index);
    let j = m.index + m[0].length;
    let depth = 0, q = null, inLineComment = false, inBlockComment = false;
    let terminated = false;
    while (j < text.length) {
      const c = text[j], next = text[j + 1];
      if (inLineComment) {
        if (c === "\n") inLineComment = false; j++; continue;
      }
      if (inBlockComment) {
        if (c === "*" && next === "/") {
          inBlockComment = false; j += 2; continue;
        } j++; continue;
      }
      if (q) {
        if (c === "\n" && q !== "`") {
          q = null;
        } else if (c === "\\") {
          j += 2; continue;
        } else if (c === q) {
          q = null; j++; continue;
        } else {
          j++; continue;
        }
      }
      if (c === "/" && next === "/") {
        inLineComment = true; j += 2; continue;
      }
      if (c === "/" && next === "*") {
        inBlockComment = true; j += 2; continue;
      }
      if (c === "\"" || c === "'" || c === "`") {
        q = c; j++; continue;
      }
      if (c === "{" || c === "[" || c === "(") {
        depth++; j++; continue;
      }
      if (c === "}" || c === "]" || c === ")") {
        if (depth > 0) depth--; j++; continue;
      }
      if (c === ";" && depth === 0) {
        terminated = true;
        j++;
        while (j < text.length && (text[j] === " " || text[j] === "\t")) j++;
        if (j < text.length && text[j] === "\r") j++;
        if (j < text.length && text[j] === "\n") j++;
        break;
      }
      j++;
    }
    if (!terminated) {
      // No terminator found: leave the statement in place instead of
      // dropping the rest of the file; convertBody already warns on
      // leftover `export` statements.
      out += text.slice(m.index);
      break;
    }
    if (ctx?.count) ctx.count("exportsRemoved");
    i = j;
  }
  return out;
}

/** Convert an MDX body. Code fences and inline code are protected. */
export function convertBody(body, ctx) {
  if (!ctx.imports) {
    ctx.imports = recordImports(body);
  }
  const unwrapped = unwrapCollectionWrappers(body, ctx);
  const chunks = splitCodeFenceChunks(unwrapped);
  const maskedFences = [];
  let t = chunks.map((c) => (c.code ? `\u0000FENCE_${maskedFences.push(c.text) - 1}\u0000` : c.text)).join("\n");
  const masked = []; // protect inline code
  // `{`template literal`}` attribute values are left alone so the tag parser can read them
  t = t.replace(/\{\s*`(?:\\.|[^`\\])*`\s*\}|`[^`\n]+`/g, (s) => (s[0] === "{" ? s : `\u0000${masked.push(s) - 1}\u0000`));
  t = t.replace(/^import\s+(?:[\w$]+\s*,?\s*)?(?:\{[^}]*\}|\*\s+as\s+[\w$]+)?\s*from\s+['"][^'"]+['"][ \t]*;?[ \t]*\r?\n?/gm, () => {
    ctx.count("importsRemoved"); return "";
  });
  t = t.replace(/^import\s+['"][^'"]+['"][ \t]*;?[ \t]*\r?\n?/gm, () => {
    ctx.count("importsRemoved"); return "";
  });
  // [slides]({importedPdf}): an imported asset used as a Markdown link destination. MDX doesn't evaluate it (live
  // renders a literal %7B…%7D href), so resolve it like an imported JSX attribute.
  t = t.replace(/\]\(\{\s*([A-Za-z_$][\w$]*)\s*\}\)/g, (s, v) => {
    const a = { key: "href", value: v, literal: false };
    if (!resolveImportedAssetAttr(a, ctx, "Markdown link")) return s;
    ctx.count("linkImportsResolved");
    return `](${a.value})`;
  });
  t = stripExportConst(t, ctx);
  if (/^export\s/m.test(t)) ctx.warn("contains `export` statements (MDX exports are not supported in Hugo)");
  t = t.replace(/\{\/\*([\s\S]*?)\*\/\}/g, "<!--$1-->");
  // JSX whitespace expressions (`text{" "}` from Prettier-wrapped MDX) are a plain space; Markdown would print them.
  t = t.replace(/(^|[^=])\{\s*(["'])\s\2\s*\}/g, (_, pre) => {
    ctx.count("jsxSpaces"); return `${pre} `;
  });
  t = t.replace(/<!--[\s\S]*?-->/g, (s) => `\u0000${masked.push(s) - 1}\u0000`); // never scan inside comments
  ctx.masked = masked;
  t = convertSegment(t, ctx);
  if (ctx.collection !== "sistent") {
    t = t.replace(/!\[([^\]]*)\]\((\.\.\/[^)\s]+)(\s+"[^"]*"|\s+'[^']*')?\)/g, (full, alt, url, title = "") => {
      const bundled = ctx.bundle?.(url);
      if (bundled) return `![${alt}](./${bundled}${title})`;
      ctx.warn(`![${alt}]: "${url}" is outside the page bundle — move it next to index.md`);
      return full;
    });
    t = t.replace(/(\[[^\]]*\]\()\/static\//g, "$1/");
  }
  while (/\u0000\d+\u0000/.test(t)) t = t.replace(/\u0000(\d+)\u0000/g, (_, n) => masked[+n]);
  t = t.replace(/\u0000FENCE_(\d+)\u0000/g, (_, n) => maskedFences[+n]);
  return t.replace(/\n{3,}/g, "\n\n");
}

/* ---------------------------------------------------------------- URL rules (port of gatsby-node.js) */
/** Port of src/utils/slugify.js. Hugo's urlize differs, so every page gets an explicit `url:` built with this. */
export const slugify = (text) => String(text).toLowerCase()
  .replace(/\s+/g, "-")
  .replace(/[^\w-]+/g, "")
  .replace(/--+/g, "-")
  .replace(/^-+/, "")
  .replace(/-+$/, "");

/** Read a top-level scalar from YAML front matter text. Returns undefined when absent, null when empty. */
export function fmGet(fm, key) {
  const lines = fm.split("\n");
  const re = new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:(.*)$`);
  for (let i = 0; i < lines.length; i++) {
    const m = re.exec(lines[i]);
    if (!m) continue;
    let v = m[1].trim();
    if (v[0] === "\"") {
      const e = /^"((?:[^"\\]|\\.)*)"/.exec(v); return e ? e[1].replace(/\\(["\\/])/g, "$1").replace(/\\n/g, "\n") : v;
    }
    if (v[0] === "'") {
      const e = /^'((?:[^']|'')*)'/.exec(v); return e ? e[1].replace(/''/g, "'") : v;
    }
    v = v.replace(/\s+#.*$/, "").replace(/^#.*$/, "");
    if (v === ">" || v === "|" || v === ">-" || v === "|-" || v === "") {
      const more = [];
      for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]); j++) more.push(lines[j].trim());
      if (!more.length) return null;
      return more.join(v.startsWith("|") ? "\n" : " ");
    }
    for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]) && !/^\s*-\s/.test(lines[j]); j++) v += " " + lines[j].trim();
    return v;
  }
  return undefined;
}
// JSX lets any element self-close (`<iframe … />`), HTML does not: the parser treats `<iframe />` as an open tag and
// swallows the rest of the page. Non-void HTML elements written self-closing get an explicit end tag.
const HTML_VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SVG_OR_MATH = /^(path|circle|rect|line|polyline|polygon|ellipse|use|stop|g|svg|image|text|tspan|defs|symbol|mask|clippath|lineargradient|radialgradient|filter|fe[a-z]+|animate[a-z]*|set|mpath|pattern|marker|desc|title|metadata|foreignobject|switch|view|math|mi|mo|mn|ms|mtext|mspace)$/i;
function closeNonVoid(html, name, tag) {
  if (!tag.selfClosing || HTML_VOID.has(name.toLowerCase()) || SVG_OR_MATH.test(name)) return html;
  return html.replace(/\s*\/>$/, `></${name}>`);
}
const isTrue = (v) => v === "true" || v === "True" || v === "TRUE"; // js-yaml 3 (gray-matter) booleans
const yamlStr = (s) => (/^[\w/.-]+$/.test(s) && !/^(true|false|null|yes|no|~|\d[\d.]*)$/i.test(s) ? s : JSON.stringify(s));
/** Front matter the converter already wrote (`url:` or `build:`): its URL fields are left alone, so reruns are no-ops. */
const isConvertedFm = (fm) => /^(url|build)\s*:/m.test(fm);

// createPages builds these collections only for `published: true`; the second set always gets pages.
const PUBLISHED_ONLY = new Set(["blog", "resources", "news", "service-mesh-books", "events", "programs", "careers", "members", "integrations"]);
const ALWAYS_PAGES = new Set(["handbook", "workshops", "kanvas-labs", "sistent", "content-learn"]);
const normUrl = (p) => `${path.posix.normalize("/" + p).replace(/\/+$/, "")}/`;

/**
 * The live URL of a document, computed exactly like gatsby-node.js (onCreateNode slug + createPages path).
 * @param collection  first folder under src/collections, or "content-learn"
 * @param rel         path inside the collection folder, POSIX separators
 * @param fm          front matter text
 * @returns {{url: string|null, reason?: 'unpublished'|'no-page'|'no-slug', fields: object, derived: Array<{url, kind}>, slug: string}}
 *   url is null when Gatsby builds no page: `unpublished` becomes `draft: true`, the rest `build: {render: never}`.
 *   derived lists the extra pages Gatsby builds from the document (`/bio`, `/programs/<programSlug>`).
 * Throws when Gatsby's slugify would crash on a missing title/category/name.
 */
export function gatsbyRoute(collection, rel, fm) {
  const get = (k) => fmGet(fm, k);
  const fields = {};
  const derived = [];
  if (collection === "content-learn") { // createFilePath + onCreate{Path,Course,Section,Chapter}Node
    const { dir, name } = path.posix.parse(rel);
    const p = name === "index" || name === "_index" ? dir : path.posix.join(dir, name);
    const parts = p.split("/").filter(Boolean);
    const type = ["learnpath", "course", "section", "chapter"][parts.length - 1];
    if (!type) return { url: null, reason: "no-page", fields, derived, slug: "" };
    const [learnpath, course, section, chapter] = parts;
    Object.assign(fields, { learnpath, course, section, chapter, pageType: type });
    for (const k of Object.keys(fields)) if (fields[k] === undefined) delete fields[k];
    return { url: normUrl(`learn/learning-paths/${p}`), fields, derived, slug: `/learn/learning-paths/${p}` };
  }
  const title = get("title");
  const permalink = get("permalink");
  const published = isTrue(get("published"));
  const sl = (v, what) => {
    if (v === undefined || v === null) throw new Error(`missing "${what}" (Gatsby's slugify would crash)`); return slugify(v);
  };
  let slug = "";
  if (permalink) slug = `/${collection}/${permalink}`;
  else {
    switch (collection) {
      case "blog": case "resources": if (published) slug = `/${collection}/${sl(get("category"), "category")}/${sl(title, "title")}`; break;
      case "news": slug = `/company/${collection}/${sl(title, "title")}`; break;
      case "service-mesh-books": case "workshops": case "kanvas-labs": slug = `/learn/${collection}/${sl(title, "title")}`; break;
      case "members": if (published) slug = `/community/members/${sl(get("name"), "name")}`; break;
      case "handbook": slug = `/community/handbook/${sl(title, "title")}`; break;
      case "events": if (title) slug = `/community/events/${slugify(title)}`; break;
      case "sistent": {
        const parts = rel.split("/");
        const component = parts[parts.length - 2];
        const file = path.posix.parse(rel).name;
        slug = `/projects/sistent/components/${component}${file === "index" ? "" : `/${file}`}`;
        Object.assign(fields, { componentName: component, pageType: file === "index" ? "overview" : file });
        break;
      }
      default: slug = `/${collection}/${sl(title, "title")}`;
    }
  }
  const hasPage = ALWAYS_PAGES.has(collection) || (PUBLISHED_ONLY.has(collection) && published);
  if (!hasPage) return { url: null, reason: PUBLISHED_ONLY.has(collection) ? "unpublished" : "no-page", fields, derived, slug };
  if (!slug) return { url: null, reason: "no-slug", fields, derived, slug };
  // Blog category pages (/blog/category/<slug>/) are a Hugo taxonomy, which reads the plural `categories` key.
  if (collection === "blog" && get("category")) fields.categories = [get("category")];
  const pagePath = collection === "integrations" ? `/cloud-native-management/meshery${slug}` : slug;
  if (collection === "members" && isTrue(get("executive_bio"))) derived.push({ url: normUrl(`${slug}/bio`), kind: "executive-bio" });
  return { url: normUrl(pagePath), fields, derived, slug };
}

/* ---------------------------------------------------------------- front matter */
// Every front-matter key that holds an image path. Blog posts also carry dark-mode and SVG variants.
const IMAGE_KEY = /^(thumbnail|darkthumbnail|thumbnail_svg|darkthumbnail_svg|image|cover|cardImage)\s*:\s*(.*)$/;
// Keys Hugo reserves for itself: `type`/`layout` would pick templates (`type: Blog` → layouts/Blog/), so they are renamed.
const FM_RENAME = { type: "content_type", layout: "gatsby_layout" };

/**
 * `route` (from gatsbyRoute) adds the explicit `url:` with a trailing slash, `draft: true` for unpublished documents,
 * `build: {render: never}` when Gatsby builds no page, and the route fields (learn path parts, Sistent component).
 */
export function convertFrontMatter(fm, slug, ctx, route) {
  const lines = fm.split("\n").map((l) => l.replace(/\r$/, ""));
  const out = [];
  const converted = isConvertedFm(fm);
  let hasSlug = false;
  const hasDraft = lines.some((l) => /^\s*draft\s*:/i.test(l));
  const hasDraftFalse = lines.some((l) => /^\s*draft\s*:\s*false\b/i.test(l));

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    let m;
    if ((m = /^(?:redirect_from|aliases)\s*:(.*)$/.exec(line))) {
      const rest = m[1].trim();
      const canonAlias = (raw) => {
        const unquoted = raw.trim().replace(/^['"]|['"]$/g, "");
        return unquoted.startsWith("/") && !/\.[a-z0-9]+$/i.test(unquoted)
          ? (unquoted === "/" ? "/" : `${unquoted.replace(/\/+$/, "")}/`)
          : unquoted;
      };
      const seen = new Set();
      const items = [];
      const addAlias = (raw) => {
        const canon = canonAlias(raw);
        if (!canon) return;
        const key = canon.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key); items.push(canon);
        }
      };
      if (!rest) {
        while (idx + 1 < lines.length && /^\s*-\s+/.test(lines[idx + 1])) {
          idx++;
          addAlias(lines[idx].replace(/^\s*-\s+/, ""));
        }
      } else if (rest.startsWith("[") && rest.endsWith("]")) {
        for (const part of rest.slice(1, -1).split(",")) addAlias(part);
      } else {
        addAlias(rest);
      }
      out.push("aliases:");
      for (const item of items) out.push(`  - ${item}`);
      if (/^redirect_from\s*:/.test(line)) ctx.count("redirectFrom");
      continue;
    }

    if ((m = /^published\s*:\s*(.*)$/.exec(line))) {
      const rawVal = m[1].trim();
      const valWithoutComment = rawVal.replace(/\s*#.*$/, "").trim();
      const lower = valWithoutComment.toLowerCase();

      // 1. Only act on boolean values (case-insensitive)
      if (lower === "true" || lower === "false") {
        if (lower === "false") {
          if (hasDraftFalse) {
            ctx.warn("published: false ignored because draft: false is already present");
          } else if (!hasDraft) {
            out.push("draft: true");
          }
        }
        continue;
      }

      // 2. Placeholder comment template line (e.g. published: # comment)
      if (rawVal.startsWith("#") || rawVal === "") {
        continue;
      }

      // 3. Restrict date branch strictly to ISO dates (YYYY-MM-DD...)
      if (/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?$/.test(valWithoutComment)) {
        out.push(`publishDate: ${valWithoutComment}`);
        continue;
      }

      // 4. Neither boolean nor ISO date: warn and preserve
      ctx.warn(`published: invalid value "${rawVal}" (expected boolean or ISO date)`);
      out.push(line);
      continue;
    }

    if ((m = IMAGE_KEY.exec(line))) {
      const v = m[2].trim().replace(/^['"]|['"]$/g, "");
      const name = /^\.\.\//.test(v) && ctx.bundle?.(v);
      if (name) {
        out.push(`${m[1]}: ${name}`);
      } else if (/^\.\.\//.test(v) || /^\/?(static|assets|src)\//.test(v)) {
        ctx.warn(`${m[1]}: "${v}" is outside the page bundle — move it next to index.md`);
        out.push(line);
      } else {
        out.push(`${m[1]}: ${v.replace(/^\.\//, "")}`);
      }
      continue;
    }

    if (!converted && (m = /^(type|layout)(\s*:.*)$/.exec(line))) {
      out.push(FM_RENAME[m[1]] + m[2]);
      ctx.count(`${m[1]}Renamed`);
      continue;
    }

    if (/^slug\s*:/.test(line)) hasSlug = true;
    out.push(line);
  }
  // content-learn courses carry the placeholder `title: "Course"`; Gatsby's <title> and headings use courseTitle.
  if (route?.fields?.pageType === "course") {
    const courseTitle = fmGet(out.join("\n"), "courseTitle");
    const ti = out.findIndex((l) => /^title\s*:/.test(l));
    if (courseTitle && ti >= 0) out[ti] = `title: ${JSON.stringify(courseTitle)}`;
  }
  if (!hasSlug && slug) {
    out.push(`slug: ${slug}`);
    ctx.count("slugAdded");
  }
  if (route && !converted) {
    const text = out.join("\n");
    if (fmGet(text, "title") === undefined) {
      const t = fmGet(text, "name") ?? fmGet(text, "chapterTitle") ?? fmGet(text, "courseTitle");
      if (t) out.push(`title: ${JSON.stringify(t)}`);
    }
    if (route.url) out.push(`url: ${yamlStr(route.url)}`);
    else if (route.reason === "unpublished") {
      if (fmGet(text, "draft") === undefined) out.push("draft: true");
    } else out.push("build:", "  render: never", "  publishResources: false");
    for (const [k, v] of Object.entries(route.fields || {})) if (fmGet(text, k) === undefined) out.push(`${k}: ${Array.isArray(v) ? `[${v.map((x) => JSON.stringify(x)).join(", ")}]` : yamlStr(v)}`);
  }
  return out.join("\n");
}

/**
 * `dir` is the source document's folder. When given, `../` front-matter images are resolved against it,
 * listed in stats.assets for the caller to copy into the bundle, and the value is rewritten to the file name.
 */
export function convertFile(source, { slug, file = "", collection, dir, renames, taken = () => false, isIndex = false, route, sistent } = {}) {
  const normFile = file ? file.replace(/\\/g, "/").replace(/^\/+/, "") : "";
  const resolvedCollection = collection ?? (normFile.includes("/") ? normFile.split("/")[0] : "");
  const stats = { components: {}, unknown: {}, counters: {}, warnings: [], assets: [] };
  const ctx = {
    file: normFile,
    collection: resolvedCollection,
    dir,
    renames,
    isIndex,
    imports: recordImports(source),
    warn: (m) => stats.warnings.push(m),
    unknown: (n) => {
      stats.unknown[n] = (stats.unknown[n] || 0) + 1;
    },
    component: (n) => {
      stats.components[n] = (stats.components[n] || 0) + 1;
    },
    snapshotComponents: () => ({ ...stats.components }),
    restoreComponents: (s) => {
      Object.keys(stats.components).forEach((k) => delete stats.components[k]); Object.assign(stats.components, s);
    },
    count: (k) => {
      stats.counters[k] = (stats.counters[k] || 0) + 1;
    },
    bundle: dir && ((v) => {
      const from = path.resolve(dir, v); const name = path.basename(from);
      // missing file, or a different file already owns this name in the bundle: leave it for the outside-bundle warning
      const local = path.join(dir, name);
      if (!fs.existsSync(from) || (fs.existsSync(local) && local !== from) || taken(name, from)
        || stats.assets.some((a) => a.name === name && a.from !== from)) return null;
      const format = sniffImageFormat(fs.readFileSync(from));
      if (format === "empty" || format === "avif" || normalizeAssetFilename(name, format) !== name) return null;
      if (!stats.assets.some((a) => a.from === from)) stats.assets.push({ from, name });
      ctx.count("assetsBundled");
      return name;
    }),
  };
  const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  let fm = "", body = source;
  if (fmMatch) {
    fm = fmMatch[1]; body = source.slice(fmMatch[0].length);
  } else ctx.warn("no front matter found; generated a minimal one");
  if (route?.error) ctx.warn(`url: ${route.error}`);
  let newFm = convertFrontMatter(fmMatch ? fm : `title: ${slug ?? path.basename(file)}`, slug, ctx, route);
  // Sistent mode (scripts/migrate-sistent.mjs): demos → {{< sistent-demo >}} + demo module, shell front matter.
  if (sistent && resolvedCollection === "sistent") {
    const s = sistent.collector.page(sistent.file, body.replace(/\r\n/g, "\n"), ctx.warn);
    body = s.body;
    newFm += `\n${sistentFrontMatter({ ...s, name: fmGet(fm, "name"), published: isTrue(fmGet(fm, "published") ?? "") }).join("\n")}`;
  }
  const newBody = convertBody(body.replace(/\r\n/g, "\n"), ctx).replace(/^\n+/, "");
  if (stats.unknown && Object.keys(stats.unknown).length) ctx.warn(`unknown components: ${Object.keys(stats.unknown).join(", ")}`);
  return { output: `---\n${newFm}\n---\n\n${newBody.trimEnd()}\n`, stats };
}

/* ---------------------------------------------------------------- template filter */
export const TEMPLATE_ALLOWLIST = [
  "blog/blog-template",
  "blog/meetTheMaintainer-template",
  "events/Z_event-template",
  "members/_member-profile-template",
  "news/news-template",
  "resources/resources-template",
];

export function isTemplatePath(rel) {
  const norm = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  return TEMPLATE_ALLOWLIST.some((prefix) => norm === prefix || norm.startsWith(prefix + "/"));
}

/* ---------------------------------------------------------------- asset format detection & normalization */
export function sniffImageFormat(buf) {
  if (!buf || buf.length === 0) return "empty";
  if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return "jpeg";
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47 &&
    buf[4] === 0x0D && buf[5] === 0x0A && buf[6] === 0x1A && buf[7] === 0x0A) return "png";
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  if (buf.length >= 12 && (buf.subarray(4, 12).toString("ascii") === "ftypavif" ||
    (buf.subarray(4, 8).toString("ascii") === "ftyp" && buf.subarray(8, 12).toString("ascii") === "mif1"))) return "avif";
  if (buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "GIF8") return "gif";
  const head = buf.subarray(0, Math.min(buf.length, 500)).toString("utf8");
  if (/<svg[\s>]/i.test(head) || /<\?xml[\s\S]*?<svg/i.test(head)) return "svg";
  return "unknown";
}

export function normalizeAssetFilename(filename, format) {
  const ext = path.extname(filename).toLowerCase();
  if (format === "empty" || format === "unknown" || format === "svg" || format === "gif") return filename;
  const base = path.basename(filename, ext);
  if (format === "jpeg" && ext !== ".jpg" && ext !== ".jpeg") return `${base}.jpg`;
  if (format === "png" && ext !== ".png") return `${base}.png`;
  if (format === "webp" && ext !== ".webp") return `${base}.webp`;
  return filename;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function assetRefRegExp(relPath) {
  return new RegExp(`(?<![\\w.-]|/)(\\./)?${escapeRegExp(relPath)}(?![\\w/-]|\\.[a-zA-Z0-9_-])`, "g");
}

function splitCodeFenceChunks(text) {
  const lines = text.split("\n");
  const chunks = [];
  let buf = [], inFence = null, fenceLen = 0;
  for (const line of lines) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (f && !inFence) {
      chunks.push({ code: false, text: buf.join("\n") });
      buf = [line];
      inFence = f[1][0];
      fenceLen = f[1].length;
    } else if (f && inFence && f[1][0] === inFence && f[1].length >= fenceLen) {
      buf.push(line);
      chunks.push({ code: true, text: buf.join("\n") });
      buf = [];
      inFence = null;
    } else {
      buf.push(line);
    }
  }
  chunks.push({ code: !!inFence, text: buf.join("\n") });
  return chunks;
}

function withMaskedNonCodeChunks(text, fn) {
  return splitCodeFenceChunks(text).map((c) => {
    if (c.code) return c.text;
    const urls = [];
    let t = c.text.replace(/https?:\/\/[^\s)'"]+/g, (u) => `\u0000URL_${urls.push(u) - 1}\u0000`);
    t = fn(t);
    return t.replace(/\u0000URL_(\d+)\u0000/g, (_, i) => urls[+i]);
  }).join("\n");
}

export function rewriteAssetReferences(text, renames) {
  if (!renames || Object.keys(renames).length === 0 || !text) return text;

  // Filter and sort renames by old path length descending so longer subpaths match first
  const entries = Object.entries(renames)
    .filter(([oldPath, newPath]) => oldPath !== newPath)
    .sort((a, b) => b[0].length - a[0].length);

  if (entries.length === 0) return text;

  return withMaskedNonCodeChunks(text, (t) => {
    for (const [oldPath, newPath] of entries) {
      t = t.replace(assetRefRegExp(oldPath), (_, prefix) => (prefix ? "./" : "") + newPath);
    }
    return t;
  });
}

export function findAssetReferences(text, assetPaths) {
  if (!assetPaths?.length || !text) return [];
  const found = new Set();
  withMaskedNonCodeChunks(text, (t) => {
    for (const p of assetPaths) {
      if (!found.has(p) && assetRefRegExp(p).test(t)) found.add(p);
    }
    return t;
  });
  return [...found];
}

export function transcodeAvifToWebp(srcFile, destFile, { execFileFn = execFileSync } = {}) {
  // 1. Try ImageMagick 7 (magick)
  try {
    execFileFn("magick", [srcFile, destFile], { stdio: "ignore" });
    return true;
  } catch { }

  // 2. Fall back to ImageMagick 6 (convert) on non-Windows only
  if (process.platform !== "win32") {
    try {
      execFileFn("convert", [srcFile, destFile], { stdio: "ignore" });
      return true;
    } catch { }
  }

  // 3. Try Python with Pillow (PIL) via argv
  const pyCode = "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], \"WEBP\")";
  try {
    execFileFn("python3", ["-c", pyCode, srcFile, destFile], { stdio: "ignore" });
    return true;
  } catch { }
  try {
    execFileFn("python", ["-c", pyCode, srcFile, destFile], { stdio: "ignore" });
    return true;
  } catch { }

  return false;
}

/* ---------------------------------------------------------------- filesystem driver */
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}

/** Parse --exclude CLI arguments (comma-separated and/or repeated flags). */
export function parseExcludeArg(args) {
  const out = new Set();
  for (let i = 0; i < args.length; i++) {
    let raw;
    if (args[i] === "--exclude" && i + 1 < args.length) raw = args[++i];
    else if (args[i].startsWith("--exclude=")) raw = args[i].slice("--exclude=".length);
    if (raw) {
      for (const item of raw.split(",")) {
        const norm = item.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
        if (norm) out.add(norm);
      }
    }
  }
  return [...out];
}

const DOC_RE = /\.mdx?$/;
const INDEX_RE = /^_?index\.mdx?$/;

/**
 * Folders that must become Hugo branch bundles (_index.md). A folder qualifies when it has
 * an index.md(x) AND either (a) holds another .md(x) page beside it (code.mdx, guidance.mdx), or
 * (b) has any .md(x) anywhere below it (course -> chapter -> section). Everything else stays a
 * leaf bundle (index.md).
 */
export function findBranchDirs(files, root) {
  const docs = files.filter((f) => DOC_RE.test(f));
  const indexDirs = new Set(docs.filter((f) => INDEX_RE.test(path.basename(f))).map((f) => path.dirname(f)));
  const branch = new Set();
  for (const f of docs) {
    const dir = path.dirname(f);
    if (!INDEX_RE.test(path.basename(f))) branch.add(dir); // (a)
    for (let a = path.dirname(dir); a !== root && a.startsWith(root); a = path.dirname(a)) branch.add(a); // (b)
  }
  return new Set([...branch].filter((d) => indexDirs.has(d)));
}

/**
 * Pass 0 of migrate(): the Gatsby URL of every document (see gatsbyRoute), the `/programs/<programSlug>` page that
 * re-renders the newest program (gatsby-node.js latestProgramsBySlug), and every URL claimed twice.
 * Documents the converter already wrote (`url:`/`build:`) keep their URL and add no extra pages.
 */
export function planRoutes(docs, claimed = new Map()) {
  const routes = new Map(), duplicates = [];
  const progs = new Map();
  for (const d of docs) {
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(d.source)?.[1]?.replace(/\r\n/g, "\n") ?? "";
    if (isConvertedFm(fm)) {
      const url = fmGet(fm, "url"); if (url) routes.set(d.file, { url, derived: [], existing: true }); continue;
    }
    let r;
    try {
      r = gatsbyRoute(d.collection, d.rel, fm);
    } catch (e) {
      r = { url: null, reason: "error", error: e.message, fields: {}, derived: [] };
    }
    routes.set(d.file, r);
    if (d.collection === "programs" && r.url) {
      const k = fmGet(fm, "programSlug") ?? "null";
      const cur = progs.get(k);
      if (!cur || r.slug > cur.slug) progs.set(k, r);
    }
  }
  for (const [k, r] of progs) r.derived.push({ url: normUrl(`programs/${k}`), kind: "program-latest" });
  const claim = (url, who) => {
    const key = url.toLowerCase();
    if (claimed.has(key)) duplicates.push({ url, files: [claimed.get(key), who] }); else claimed.set(key, who);
  };
  for (const d of docs) {
    const r = routes.get(d.file);
    if (r?.url) claim(r.url, d.key);
    for (const x of r?.derived ?? []) claim(x.url, `${d.key} (${x.kind})`);
  }
  return { routes, duplicates };
}

/** Run front matter + body through convertFile so generated pages are already in converted form (reruns are no-ops). */
function generatedPage(fmLines, { slug, file, collection }) {
  return convertFile(`---\n${fmLines.join("\n")}\n---\n`, { slug, file, collection }).output;
}

export const SOURCE_CODE_EXT = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]);

export function migrate({ src, dest, dryRun = false, exclude = [], only, execFileFn = execFileSync, collection: collectionName, report: sharedReport, written: sharedWritten, writtenAssets: sharedWrittenAssets, writtenTargets: sharedWrittenTargets, bundledOwners: sharedBundledOwners, urls: sharedUrls, sourceSha, sistentIsland }) {
  const sistentCollector = createSistentCollector({ sourceSha });
  const excludeList = Array.isArray(exclude) ? exclude : String(exclude).split(",");
  const excludeSet = new Set(
    excludeList.map((s) => String(s).trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "")).filter(Boolean)
  );
  const onlySet = only && new Set((Array.isArray(only) ? only : String(only).split(",")).map((s) => String(s).trim()).filter(Boolean));
  const report = sharedReport || {
    generated: new Date().toISOString(), dryRun, sourceSha: sourceSha ?? null, excluded: [...excludeSet], only: onlySet ? [...onlySet] : null, excludedFiles: 0,
    files: 0, converted: 0, withWarnings: 0, assetsCopied: 0, assetsBundled: 0,
    templatesSkipped: 0, skippedTemplates: [], assetsRenamed: 0, assetRenames: [],
    emptyAssets: [], transcodeFailures: [], renameCollisions: [], assetsTranscoded: [],
    pagesOut: 0, branchBundles: 0, collisions: [],
    rendered: 0, drafts: 0, headless: 0, derived: 0, duplicates: [],
    components: {}, unknown: {}, byCollection: {}, warnings: []
  };
  report.duplicates ||= [];
  const bump = (o, k, n = 1) => {
    o[k] = (o[k] || 0) + n;
  };
  const root = path.resolve(src);
  const allFiles = [...walk(root)].sort();
  // --only <a,b> keeps just those collections (content-learn counts as one collection)
  const skipCollection = (top) => excludeSet.has(top) || (collectionName && excludeSet.has(collectionName))
    || (onlySet && !onlySet.has(collectionName || top));

  // Pass 0: URLs. Duplicates abort the run before anything is written (Gatsby's createPagePathGuard would panic).
  const routeDocs = [];
  for (const file of allFiles) {
    const rel = path.relative(src, file).replace(/\\/g, "/");
    const top = rel.split("/")[0];
    if (!DOC_RE.test(file) || isTemplatePath(rel) || skipCollection(top)) continue;
    if (!collectionName && !rel.includes("/")) continue; // loose files beside the collections have no Gatsby route
    const collection = collectionName || top;
    routeDocs.push({ file, key: rel, collection, rel: collectionName ? rel : rel.slice(top.length + 1), source: fs.readFileSync(file, "utf8") });
  }
  const { routes, duplicates } = planRoutes(routeDocs, sharedUrls);
  if (duplicates.length) {
    report.duplicates.push(...duplicates);
    return report;
  }
  // templates are skipped, so they must not turn a folder into a branch bundle
  const branchDirs = findBranchDirs(allFiles.filter((f) => !isTemplatePath(path.relative(src, f))), root);
  // Folders with non-index docs and sibling assets must become leaf bundles (<dir>/<docBase>/index.md)
  // so Hugo publishes sibling assets next to each page while preserving every page URL.
  const dirInventory = new Map();
  for (const file of allFiles) {
    const relNorm = path.relative(src, file).replace(/\\/g, "/");
    const topCollection = relNorm.split("/")[0];
    if (skipCollection(topCollection) || isTemplatePath(path.relative(src, file))) continue;
    const d = path.dirname(file);
    let entry = dirInventory.get(d);
    if (!entry) {
      entry = { docs: [], assets: 0 }; dirInventory.set(d, entry);
    }
    if (DOC_RE.test(file)) entry.docs.push(file);
    else entry.assets++;
  }
  const isLearnSrc = collectionName === "content-learn" || path.basename(path.resolve(src)) === "content-learn";
  const promoteDocsByDir = new Map();
  for (const [d, entry] of dirInventory.entries()) {
    const isLearnDir = isLearnSrc || d.replace(/\\/g, "/").split("/").includes("content-learn");
    const hasIndex = entry.docs.some((f) => INDEX_RE.test(path.basename(f)));
    if (entry.docs.length > 0 && (entry.assets > 0 || isLearnDir) && (!hasIndex || isLearnDir)) {
      const docsToPromote = isLearnDir
        ? entry.docs.filter((f) => !INDEX_RE.test(path.basename(f)))
        : entry.docs;
      if (docsToPromote.length > 0) {
        promoteDocsByDir.set(d, docsToPromote.map((f) => path.basename(f, path.extname(f))));
      }
    }
  }
  const docFiles = [];
  const renamesByDir = new Map();
  const failedTranscodesByDir = new Map();
  const writtenTargets = sharedWrittenTargets || new Set();
  const bundledOwners = sharedBundledOwners || new Map();
  const written = sharedWritten || new Map(); // lower-cased output path -> source path, so two sources never write one file
  const writtenAssets = sharedWrittenAssets || new Map();
  const seenAliases = new Map(); // lower-cased canonical alias -> first source rel

  function forEachAncestorDir(fileDir, fn) {
    let curDir = fileDir;
    while (true) {
      fn(curDir);
      if (curDir === src || path.relative(src, curDir) === "") break;
      const parent = path.dirname(curDir);
      if (parent === curDir || path.relative(src, parent).startsWith("..")) break;
      curDir = parent;
    }
  }

  function registerRename(fileDir, oldBaseName, newBaseName) {
    forEachAncestorDir(fileDir, (curDir) => {
      const oldRel = path.relative(curDir, path.join(fileDir, oldBaseName)).replace(/\\/g, "/");
      const newRel = path.relative(curDir, path.join(fileDir, newBaseName)).replace(/\\/g, "/");
      const map = renamesByDir.get(curDir) || {};
      map[oldRel] = newRel;
      renamesByDir.set(curDir, map);
    });
  }

  function recordTranscodeFailure(fileDir, baseName, relNorm) {
    const entry = { file: relNorm, referencedBy: [] };
    report.transcodeFailures.push(entry);
    report.warnings.push({ file: relNorm, message: "AVIF transcoding to WebP failed" });
    forEachAncestorDir(fileDir, (curDir) => {
      const relToDocDir = path.relative(curDir, path.join(fileDir, baseName)).replace(/\\/g, "/");
      const map = failedTranscodesByDir.get(curDir) || new Map();
      map.set(relToDocDir, entry);
      failedTranscodesByDir.set(curDir, map);
    });
  }

  // Pass 1: assets
  for (const file of allFiles) {
    const rel = path.relative(src, file);
    const relNorm = rel.replace(/\\/g, "/");
    const topCollection = relNorm.split("/")[0];
    if (skipCollection(topCollection)) {
      report.excludedFiles++;
      continue;
    }
    if (isTemplatePath(rel)) {
      report.templatesSkipped++;
      report.skippedTemplates.push(relNorm);
      continue;
    }
    const ext = path.extname(file);
    const isDoc = ext === ".mdx" || ext === ".md";
    if (isDoc) {
      docFiles.push(file);
      continue;
    }
    // React/styled-components source next to an MDX file (Blog.style.js, tableData.js, …) is code the converted page
    // no longer uses; copying it would publish it as a page resource.
    if (SOURCE_CODE_EXT.has(ext.toLowerCase())) {
      report.sourceFilesSkipped = (report.sourceFilesSkipped || 0) + 1;
      continue;
    }

    // two assets whose paths differ only by case would overwrite each other on a case-insensitive filesystem
    const fileBuf = fs.readFileSync(file);
    const format = sniffImageFormat(fileBuf);
    const dir = path.dirname(file);
    const oldName = path.basename(file);
    const targetDir = path.dirname(path.join(dest, rel));

    if (format === "empty") {
      const target = path.join(targetDir, oldName);
      const targetKey = target.toLowerCase();
      if (writtenAssets.has(targetKey)) {
        report.collisions.push({ output: relNorm, sources: [writtenAssets.get(targetKey), rel] });
        continue;
      }
      writtenAssets.set(targetKey, rel);
      writtenTargets.add(target);
      report.emptyAssets.push(relNorm);
      report.warnings.push({ file: relNorm, message: "zero-byte asset" });
      if (!dryRun) {
        fs.mkdirSync(targetDir, { recursive: true });
        fs.copyFileSync(file, target);
      }
      report.assetsCopied++;
      continue;
    }

    if (format === "avif") {
      const lowerExt = ext.toLowerCase();
      let newName = lowerExt === ".avif" ? `${path.basename(file, ext)}.webp` : oldName;
      let target = path.join(targetDir, newName);
      let isRenamed = newName !== oldName;

      if (isRenamed) {
        if (fs.existsSync(path.join(dir, newName)) || writtenTargets.has(target) || writtenAssets.has(target.toLowerCase())) {
          report.renameCollisions.push({ from: relNorm, target: newName });
          report.warnings.push({ file: relNorm, message: `rename collision: ${newName} already exists, skipping rename` });
          newName = oldName;
          target = path.join(targetDir, oldName);
          isRenamed = false;
        }
      }

      const targetKey = target.toLowerCase();
      const outRel = path.join(path.dirname(rel), newName).replace(/\\/g, "/");
      if (writtenAssets.has(targetKey)) {
        report.collisions.push({ output: outRel, sources: [writtenAssets.get(targetKey), rel] });
        continue;
      }
      writtenAssets.set(targetKey, rel);
      writtenTargets.add(target);

      if (!dryRun) {
        fs.mkdirSync(targetDir, { recursive: true });
        const ok = transcodeAvifToWebp(file, target, { execFileFn });
        if (!ok) {
          recordTranscodeFailure(dir, oldName, relNorm);
          continue;
        }
      }
      report.assetsTranscoded.push(relNorm);
      report.assetsCopied++;

      if (isRenamed) {
        report.assetsRenamed++;
        report.assetRenames.push({ from: relNorm, to: newName });
        registerRename(dir, oldName, newName);
      }
      continue;
    }

    let newName = normalizeAssetFilename(oldName, format);
    const promotedBases = promoteDocsByDir.get(dir);
    const targetDirs = promotedBases
      ? promotedBases.map((b) => path.join(path.dirname(path.join(dest, rel)), b))
      : [path.dirname(path.join(dest, rel))];
    let target = path.join(targetDirs[0], newName);
    let isRenamed = newName !== oldName;

    if (isRenamed) {
      if (fs.existsSync(path.join(dir, newName)) || targetDirs.some((td) => writtenTargets.has(path.join(td, newName))) || writtenAssets.has(target.toLowerCase())) {
        report.renameCollisions.push({ from: relNorm, target: newName });
        report.warnings.push({ file: relNorm, message: `rename collision: ${newName} already exists, skipping rename` });
        newName = oldName;
        target = path.join(targetDirs[0], oldName);
        isRenamed = false;
      } else {
        report.assetsRenamed++;
        report.assetRenames.push({ from: relNorm, to: newName });
        registerRename(dir, oldName, newName);
      }
    }

    const targetKey = target.toLowerCase();
    const outRel = path.join(path.dirname(rel), newName).replace(/\\/g, "/");
    if (writtenAssets.has(targetKey)) {
      report.collisions.push({ output: outRel, sources: [writtenAssets.get(targetKey), rel] });
      continue;
    }
    writtenAssets.set(targetKey, rel);

    for (const td of targetDirs) {
      const t = path.join(td, newName);
      if (!dryRun) {
        fs.mkdirSync(td, { recursive: true });
        fs.copyFileSync(file, t);
      }
      writtenTargets.add(t);
      report.assetsCopied++;
    }
  }

  // Pass 2: docs
  for (const file of docFiles) {
    const rel = path.relative(src, file);
    const collection = collectionName || rel.split(path.sep)[0];
    const ext = path.extname(file);
    // An index file in a folder that also holds other pages must be _index.md. As index.md it would
    // make a leaf bundle and Hugo would turn its sibling pages into unrendered resources.
    const isIndexName = INDEX_RE.test(path.basename(file));
    const isBranchIndex = (isIndexName && branchDirs.has(path.dirname(file))) || path.basename(file, ext) === "_index";
    const base = path.basename(file, ext);
    const isPromotedLeaf = promoteDocsByDir.get(path.dirname(file))?.includes(base);
    const canPromoteBundle = !isBranchIndex && !isIndexName && !isPromotedLeaf && collection !== "sistent";
    let outRel = isBranchIndex
      ? path.join(path.dirname(rel), "_index.md")
      : isPromotedLeaf
        ? path.join(path.dirname(rel), base, "index.md")
        : rel.replace(DOC_RE, ".md");
    if (collection === "sistent") outRel = path.join("projects", outRel); // live: /projects/sistent/components/<c>/
    let target = path.join(dest, outRel);
    const bundleDir = canPromoteBundle ? path.join(dest, path.dirname(rel), base) : path.dirname(target);
    const col = (report.byCollection[collection] ||= { files: 0, converted: 0, pagesOut: 0, branchBundles: 0, withWarnings: 0 });

    report.files++; col.files++;
    if (!canPromoteBundle) {
      const key = path.join(dest, outRel).toLowerCase();
      if (written.has(key)) {
        report.collisions.push({ output: outRel, sources: [written.get(key), rel] }); continue;
      }
      written.set(key, rel);
    }
    const slug = isIndexName ? path.basename(path.dirname(file)) : base;

    let sourceText = fs.readFileSync(file, "utf8");
    const dirFailures = failedTranscodesByDir.get(path.dirname(file));
    if (dirFailures) {
      const docRel = rel.replace(/\\/g, "/");
      for (const ref of findAssetReferences(sourceText, [...dirFailures.keys()])) {
        dirFailures.get(ref).referencedBy.push(docRel);
      }
    }
    const dirRenames = renamesByDir.get(path.dirname(file));
    if (dirRenames) {
      sourceText = rewriteAssetReferences(sourceText, dirRenames);
    }

    // const isLeaf = (isIndexName && !isBranchIndex) || isPromotedLeaf;
    const route = routes.get(file);
    const { output, stats } = convertFile(sourceText, {
      slug, file: rel, collection, route: route?.existing ? undefined : route, sistent: { collector: sistentCollector, file },
      dir: ((!isBranchIndex || collection === "content-learn") && collection !== "sistent") ? path.dirname(file) : undefined,
      isIndex: isIndexName || isPromotedLeaf,
      renames: dirRenames,
      taken: (name, from) => {
        if (canPromoteBundle && name.toLowerCase() === "index.md") return true;
        const destPath = path.join(bundleDir, name);
        const lowerKey = destPath.toLowerCase();
        if (written.has(lowerKey)) return true;
        if (writtenTargets.has(destPath)) {
          const owner = bundledOwners.get(destPath);
          return owner && from ? owner !== from : true;
        }
        if (writtenAssets.has(lowerKey)) {
          const owner = writtenAssets.get(lowerKey);
          return owner && from ? owner !== from : true;
        }
        return false;
      },
    });
    if (canPromoteBundle) {
      if (stats.assets.length > 0) {
        outRel = path.join(path.dirname(rel), base, "index.md");
        target = path.join(dest, outRel);
      }
      const key = path.join(dest, outRel).toLowerCase();
      if (written.has(key)) {
        report.collisions.push({ output: outRel, sources: [written.get(key), rel] }); continue;
      }
      written.set(key, rel);
    }
    for (const a of stats.assets) {
      const destPath = path.join(path.dirname(target), a.name);
      writtenTargets.add(destPath);
      bundledOwners.set(destPath, a.from);
      writtenAssets.set(destPath.toLowerCase(), a.from);
    }
    const fmAliasMatch = output.match(/^---\n([\s\S]*?)\n---/);
    if (fmAliasMatch) {
      const aliasBlock = fmAliasMatch[1].match(/^aliases:\s*\n((?:\s+-\s+[^\n]+\n?)*)/m);
      if (aliasBlock) {
        for (const itemLine of aliasBlock[1].split("\n")) {
          const am = /^\s+-\s+(.+)$/.exec(itemLine);
          if (!am) continue;
          const aliasVal = am[1].trim().replace(/^['"]|['"]$/g, "");
          const aliasKey = aliasVal.toLowerCase();
          if (seenAliases.has(aliasKey)) {
            stats.warnings.push(`duplicate alias "${aliasVal}" also claimed by ${seenAliases.get(aliasKey)}`);
          } else {
            seenAliases.set(aliasKey, rel.replace(/\\/g, "/"));
          }
        }
      }
    }
    for (const [k, v] of Object.entries(stats.components)) bump(report.components, k, v);
    for (const [k, v] of Object.entries(stats.unknown)) bump(report.unknown, k, v);
    if (stats.warnings.length) {
      report.withWarnings++; col.withWarnings++;
      stats.warnings.forEach((w) => report.warnings.push({ file: rel, message: w }));
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, output);
      stats.assets.forEach((a) => fs.copyFileSync(a.from, path.join(path.dirname(target), a.name)));
    }
    report.assetsBundled += stats.assets.length;
    report.converted++; col.converted++;
    report.pagesOut++; col.pagesOut++;
    if (isBranchIndex) {
      report.branchBundles++; col.branchBundles++;
    }
    if (route && !route.existing) {
      const kind = route.url ? "rendered" : route.reason === "unpublished" ? "drafts" : "headless";
      report[kind]++; bump(col, kind);
    }
    // Extra pages Gatsby builds from this document: a stub with the URL that renders the source page (layouts/_default/<kind>.html).
    for (const x of route?.existing ? [] : route?.derived ?? []) {
      const relPosix = outRel.replace(/\\/g, "/");
      const sourcePage = `/${/(^|\/)_?index\.md$/.test(relPosix) ? path.posix.dirname(relPosix) : relPosix.replace(/\.md$/, "")}`.replace(/\/\.$/, "");
      const name = x.kind === "executive-bio" ? path.basename(path.dirname(file)) : x.url.split("/")[2];
      const stubRel = path.join(collection, x.kind === "executive-bio" ? "executive-bios" : "latest", `${name}.md`);
      const key = path.join(dest, stubRel).toLowerCase();
      if (written.has(key)) {
        report.collisions.push({ output: stubRel, sources: [written.get(key), `${rel} (${x.kind})`] }); continue;
      }
      written.set(key, `${rel} (${x.kind})`);
      const title = fmGet(sourceText, "title") ?? fmGet(sourceText, "name") ?? name;
      const stub = generatedPage([`title: ${JSON.stringify(title)}`, `url: ${yamlStr(x.url)}`, `layout: ${x.kind}`,
        `source_page: ${yamlStr(sourcePage)}`, "build:", "  list: never"], { slug: name, file: stubRel, collection });
      if (!dryRun) {
        fs.mkdirSync(path.dirname(path.join(dest, stubRel)), { recursive: true });
        fs.writeFileSync(path.join(dest, stubRel), stub);
      }
      report.derived++; bump(col, "derived");
    }
  }
  // A section Gatsby never built a page for must not appear at /<collection>/: give it a non-rendering _index.md.
  for (const collection of new Set(docFiles.map((f) => collectionName || path.relative(src, f).split(path.sep)[0]))) {
    if (collection === "sistent") continue; // pages live under projects/sistent/ (its _index.md is hand-written)
    const dir = collectionName ? "" : collection;
    const rel = path.join(dir, "_index.md");
    const target = path.join(dest, rel);
    if (["_index.md", "index.md"].some((n) => written.has(path.join(dest, dir, n).toLowerCase()) || fs.existsSync(path.join(dest, dir, n)))) continue;
    written.set(target.toLowerCase(), `${collection} (section)`);
    const page = generatedPage([`title: ${JSON.stringify(collection)}`, "# No Gatsby page at this path: the section exists for its children only.",
      "build:", "  render: never", "  list: always"], { slug: path.basename(path.join(dest, dir)), file: rel, collection });
    if (!dryRun) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, page);
    }
  }
  if (sistentCollector.components.size) { // demos/<component>.jsx + the export list in docs.jsx
    const islandDir = sistentIsland || path.resolve(dest, "../assets/js/islands/sistent");
    // Without the island (e.g. a scratch --dest), report the modules but write nothing outside --dest.
    const r = sistentCollector.write(islandDir, { dryRun: dryRun || !fs.existsSync(path.join(islandDir, "runtime.jsx")) });
    report.sistent = { demoModules: r.written.length, icons: r.icons, problems: r.problems };
    r.problems.forEach((m) => report.warnings.push({ file: "sistent", message: m }));
  }
  return report;
}

/**
 * Update `collections` and `source_sha` in data/migration.json. The other keys belong to other tools, so the rest of
 * the file keeps its text and formatting (one row per line).
 */
export function updateProgress(file, report) {
  let text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "{\n  \"collections\": []\n}\n";
  const cur = JSON.parse(text);
  const cols = cur.collections || [];
  for (const [name, c] of Object.entries(report.byCollection)) {
    const e = cols.find((x) => x.name === name);
    if (e) {
      e.converted = c.converted; e.estimate = Math.max(e.estimate || 0, c.files);
    } else cols.push({ name, estimate: c.files, converted: c.converted, owner: "" });
  }
  const row = (o) => `{${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")}}`;
  const arr = `"collections": [\n${cols.map((o) => `    ${row(o)}`).join(",\n")}\n  ]`;
  const start = text.indexOf("\"collections\"");
  if (start === -1) text = text.replace(/\{\s*/, `{\n  ${arr},\n  `);
  else {
    let i = text.indexOf("[", start), depth = 0, q = false;
    for (; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === "\\") i++; else if (ch === "\"") q = false; continue;
      }
      if (ch === "\"") q = true; else if (ch === "[") depth++; else if (ch === "]" && --depth === 0) break;
    }
    text = text.slice(0, start) + arr + text.slice(i + 1);
  }
  if (report.sourceSha) {
    if (/"source_sha"\s*:/.test(text)) text = text.replace(/("source_sha"\s*:\s*)"[^"]*"/, `$1${JSON.stringify(report.sourceSha)}`);
    else text = text.replace("\"collections\"", `"source_sha": ${JSON.stringify(report.sourceSha)},\n  "collections"`);
  }
  JSON.parse(text); // never write a broken file
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) fs.writeFileSync(file, text);
}

/* ---------------------------------------------------------------- CLI */
function main() {
  const args = process.argv.slice(2);
  const get = (f) => {
    const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1];
  };
  const defaultSrc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src/collections");
  const src = get("--src") || (fs.existsSync(defaultSrc) ? defaultSrc : undefined);
  if (args.includes("--help") || !src) {
    console.log("Usage: migrate-mdx.mjs [--src <collections dir>]... [--dest content] [--only <col1,col2>] [--exclude <col1,col2>] [--dry-run] [--report report.json] [--progress data/migration.json] [--source-sha <sha>] [--strict]");
    console.log("  --src may be repeated (src/collections and content-learn). Duplicate URLs always exit 1 and write nothing.");
    process.exit(args.includes("--help") ? 0 : 1);
  }
  const dryRun = args.includes("--dry-run");
  const exclude = parseExcludeArg(args);
  const only = get("--only")?.split(",").map((x) => x.trim()).filter(Boolean);
  const destRoot = get("--dest") || "content";
  const srcs = args.flatMap((a, i) => (a === "--src" ? [args[i + 1]] : []));
  const written = new Map();
  const writtenAssets = new Map();
  const writtenTargets = new Set();
  const bundledOwners = new Map();
  const urls = new Map();
  let report;
  for (const s of srcs.length ? srcs : [src]) {
    const learn = path.basename(path.resolve(s)) === "content-learn";
    report = migrate({
      src: s,
      dest: learn ? path.join(destRoot, "learn", "learning-paths") : destRoot,
      dryRun,
      exclude,
      only,
      collection: learn ? "content-learn" : undefined,
      report,
      written,
      writtenAssets,
      writtenTargets,
      bundledOwners,
      urls,
      sourceSha: get("--source-sha"),
    });
    if (report.duplicates.length) break;
  }
  if (report.duplicates.length) {
    console.error(`${report.duplicates.length} duplicate URL(s): Gatsby would panic (createPagePathGuard). Nothing written.`);
    report.duplicates.forEach((x) => console.error(`  ${x.url}: ${x.files.join(" and ")}`));
    process.exit(1);
  }
  if (get("--report")) fs.writeFileSync(get("--report"), JSON.stringify(report, null, 2));
  if (get("--progress") && !dryRun) updateProgress(get("--progress"), report);
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(", ") || "—";
  console.log(`${dryRun ? "[dry-run] " : ""}${report.converted}/${report.files} documents converted, ${report.assetsCopied} assets (+${report.assetsBundled} pulled into bundles), ${report.templatesSkipped} templates skipped, ${report.withWarnings} with warnings`);
  console.log(`URLs: ${report.rendered} pages with url:, ${report.drafts} drafts (unpublished), ${report.headless} headless (no Gatsby page), ${report.derived} extra pages (/bio, /programs/<slug>)`);
  if (report.excluded?.length) {
    console.log(`Excluded collections (${report.excluded.join(", ")}): ${report.excludedFiles} files skipped`);
  }
  if (report.skippedTemplates?.length) {
    console.log(`Skipped template items (${report.skippedTemplates.length}):`);
    report.skippedTemplates.forEach((t) => console.log(`  - ${t}`));
  }
  if (report.emptyAssets?.length) {
    console.log(`Zero-byte SVGs warning list (${report.emptyAssets.length}):`);
    report.emptyAssets.forEach((s) => console.log(`  - ${s}`));
  }
  if (report.assetRenames?.length) {
    console.log(`Normalized mismatched assets (${report.assetRenames.length}):`);
    report.assetRenames.forEach((r) => console.log(`  - ${r.from} -> ${r.to}`));
  }
  if (report.renameCollisions?.length) {
    console.log(`Rename collisions skipped (${report.renameCollisions.length}):`);
    report.renameCollisions.forEach((c) => console.log(`  - ${c.from} -> ${c.target} (target already exists)`));
  }
  if (report.transcodeFailures?.length) {
    console.log(`AVIF transcode failures (${report.transcodeFailures.length}):`);
    report.transcodeFailures.forEach((f) => {
      const refs = f.referencedBy?.length ? ` (referenced by: ${f.referencedBy.join(", ")})` : "";
      console.log(`  - ${f.file}${refs}`);
    });
  }
  console.log(`components → shortcodes: ${top(report.components)}`);
  console.log(`unknown components:      ${top(report.unknown)}`);
  for (const [name, c] of Object.entries(report.byCollection).sort(([a], [b]) => a.localeCompare(b))) {
    const flag = c.files === c.pagesOut ? "ok      " : "MISMATCH";
    console.log(`  ${flag} ${name}: ${c.files} documents in -> ${c.pagesOut} pages out (${c.branchBundles} branch bundles)`);
  }
  for (const c of report.collisions) console.error(`COLLISION: ${c.sources.join(" + ")} both write ${c.output}`);
  if (report.collisions.length) process.exit(1);
  if (report.transcodeFailures?.length) {
    process.exit(1);
  }
  if (args.includes("--strict") && (report.withWarnings || report.transcodeFailures?.length)) {
    process.exit(1);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
