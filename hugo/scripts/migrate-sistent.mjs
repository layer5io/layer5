/**
 * Sistent mode of scripts/migrate-mdx.mjs (P4-08, decision docs/decisions/sistent.md option A).
 *
 * The Sistent component docs (src/collections/sistent/components/<component>/{index,code,guidance}.mdx) mix prose,
 * `export`ed React demos, inline JSX demos and <CodeBlock> samples. Hugo can't run JSX, so for each page this module:
 *   - moves every top-level `export` (const / function / default function) into the component's demo module
 *     assets/js/islands/sistent/demos/<component>.jsx, verbatim;
 *   - turns every top-level JSX block into Markdown/HTML: plain HTML wrappers (div.showcase, Row, …) stay as HTML,
 *     each React subtree becomes an `Inline<Page><n>` export in the demo module and a `{{< sistent-demo >}}`
 *     placeholder, <CodeBlock> becomes a fenced block (collapsible ones behind a CSS-only "Show Code" checkbox);
 *   - records the page's imports, rewritten for the island (Gatsby-only modules → runtime.jsx and shims/).
 * createSistentCollector().write() then writes one demo module per component and the export list in docs.jsx.
 */
import fs from "node:fs";
import path from "node:path";

/* ---------------------------------------------------------------- JS / JSX scanner */
const isIdStart = (c) => /[A-Za-z_$]/.test(c || "");
const isIdChar = (c) => /[\w$]/.test(c || "");

function skipString(t, i) { // t[i] is ' or "
  const q = t[i];
  for (let j = i + 1; j < t.length; j++) {
    if (t[j] === "\\") {
      j++; continue;
    }
    if (t[j] === q || t[j] === "\n") return j + 1;
  }
  return t.length;
}

function skipTemplate(t, i) { // t[i] is `
  for (let j = i + 1; j < t.length; j++) {
    if (t[j] === "\\") {
      j++; continue;
    }
    if (t[j] === "`") return j + 1;
    if (t[j] === "$" && t[j + 1] === "{") j = scanJs(t, j + 2, "}") - 1;
  }
  return t.length;
}

function skipComment(t, i) {
  if (t[i + 1] === "/") {
    const e = t.indexOf("\n", i); return e < 0 ? t.length : e;
  }
  const e = t.indexOf("*/", i + 2); return e < 0 ? t.length : e + 2;
}

// `<` starts JSX when it follows one of these (or `return`), not an operand.
const JSX_AFTER = new Set(["", "(", ",", "=", ":", "?", "&", "|", "{", "[", "!", ";", ">", "}"]);
function prevSignificant(t, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(t[j])) j--;
  if (j < 0) return "";
  if (isIdChar(t[j])) {
    let k = j; while (k >= 0 && isIdChar(t[k])) k--;
    const word = t.slice(k + 1, j + 1);
    return word === "return" ? "" : "id";
  }
  return t[j];
}

/** Scan JS from i until the unmatched `closer` (exclusive of nesting); returns the index after it (or t.length). */
export function scanJs(t, i, closer) {
  const stack = [];
  while (i < t.length) {
    const c = t[i];
    if (c === "\"" || c === "'") {
      i = skipString(t, i); continue;
    }
    if (c === "`") {
      i = skipTemplate(t, i); continue;
    }
    if (c === "/" && (t[i + 1] === "/" || t[i + 1] === "*")) {
      i = skipComment(t, i); continue;
    }
    if (c === "<" && (isIdStart(t[i + 1]) || t[i + 1] === ">") && JSX_AFTER.has(prevSignificant(t, i))) {
      const el = parseJsx(t, i);
      if (el) {
        i = el.end; continue;
      }
    }
    if (c === "(" || c === "[" || c === "{") stack.push(c);
    else if (c === ")" || c === "]" || c === "}") {
      if (!stack.length) {
        if (c === closer) return i + 1;
      } else stack.pop();
    }
    i++;
  }
  return t.length;
}

/**
 * Parse one JSX element starting at t[i] === '<'. Returns
 * { name, attrs: [{ key, value, literal, expr, raw }], children: [node|{text}|{expr}], start, end, selfClosing } or null.
 */
export function parseJsx(t, i) {
  const start = i;
  if (t[i] !== "<") return null;
  i++;
  let name = "";
  while (i < t.length && /[\w$.:-]/.test(t[i])) name += t[i++];
  if (name && !isIdStart(name[0])) return null;
  const attrs = [];
  for (;;) {
    while (i < t.length && /\s/.test(t[i])) i++;
    if (i >= t.length) return null;
    if (t[i] === "/" && t[i + 1] === ">") return { name, attrs, children: [], start, end: i + 2, selfClosing: true };
    if (t[i] === ">") {
      i++; break;
    }
    if (t[i] === "{") { // spread / comment
      const e = scanJs(t, i + 1, "}");
      attrs.push({ key: "", expr: t.slice(i + 1, e - 1), raw: t.slice(i, e) });
      i = e; continue;
    }
    const a0 = i;
    let key = "";
    while (i < t.length && /[\w$.:-]/.test(t[i])) key += t[i++];
    if (!key) return null;
    while (i < t.length && /[ \t]/.test(t[i])) i++;
    if (t[i] !== "=") {
      attrs.push({ key, value: true, literal: true, raw: t.slice(a0, i) }); continue;
    }
    i++;
    while (i < t.length && /\s/.test(t[i])) i++;
    if (t[i] === "\"" || t[i] === "'") {
      const q = t[i]; const e = t.indexOf(q, i + 1);
      if (e < 0) return null;
      attrs.push({ key, value: t.slice(i + 1, e), literal: true, raw: t.slice(a0, e + 1) });
      i = e + 1;
    } else if (t[i] === "{") {
      const e = scanJs(t, i + 1, "}");
      attrs.push({ key, expr: t.slice(i + 1, e - 1), raw: t.slice(a0, e) });
      i = e;
    } else return null;
  }
  const children = [];
  let text = "";
  const flush = () => {
    if (text) children.push({ text }); text = "";
  };
  while (i < t.length) {
    if (t[i] === "<" && t[i + 1] === "/") {
      const close = /^<\/\s*([\w$.:-]*)\s*>/.exec(t.slice(i, i + 200));
      if (!close || close[1] !== name) return null;
      flush();
      return { name, attrs, children, start, end: i + close[0].length, selfClosing: false };
    }
    if (t[i] === "<" && (isIdStart(t[i + 1]) || t[i + 1] === ">")) {
      const el = parseJsx(t, i);
      if (!el) return null;
      flush(); children.push(el); i = el.end; continue;
    }
    if (t[i] === "{") {
      const e = scanJs(t, i + 1, "}");
      flush(); children.push({ expr: t.slice(i + 1, e - 1) }); i = e; continue;
    }
    if (t[i] === "`") { // MDX parses Markdown inline code inside JSX text: `<Avatar>` is code, not a tag
      const e = t.indexOf("`", i + 1);
      if (e > 0 && !t.slice(i, e).includes("\n")) {
        text += t.slice(i, e + 1); i = e + 1; continue;
      }
    }
    text += t[i++];
  }
  return null;
}

/** End of a top-level `export …` statement starting at i (after the trailing newline). */
export function scanStatement(t, i) {
  const stack = [];
  let j = i;
  while (j < t.length) {
    const c = t[j];
    if (c === "\"" || c === "'") {
      j = skipString(t, j); continue;
    }
    if (c === "`") {
      j = skipTemplate(t, j); continue;
    }
    if (c === "/" && (t[j + 1] === "/" || t[j + 1] === "*")) {
      j = skipComment(t, j); continue;
    }
    if (c === "<" && (isIdStart(t[j + 1]) || t[j + 1] === ">") && JSX_AFTER.has(prevSignificant(t, j))) {
      const el = parseJsx(t, j);
      if (el) {
        j = el.end; continue;
      }
    }
    if (c === "(" || c === "[" || c === "{") stack.push(c);
    else if (c === ")" || c === "]" || c === "}") stack.pop();
    else if (c === ";" && !stack.length) {
      j++; break;
    } else if (c === "\n" && !stack.length) {
      // A newline at depth 0 ends the statement unless the expression obviously continues.
      const prev = prevSignificant(t, j);
      const arrow = prev === ">" && t.slice(0, j).trimEnd().endsWith("=>");
      const next = t.slice(j + 1).trimStart();
      const continues = /^[=,(:?&|+\-*{[]$/.test(prev) || arrow || /^(?:[.?:)\]}]|&&|\|\||[+*/-])/.test(next);
      if (prev && !continues) {
        j++; break;
      }
    }
    j++;
  }
  while (j < t.length && (t[j] === " " || t[j] === "\t")) j++;
  if (t[j] === "\n") j++;
  return j;
}

/* ---------------------------------------------------------------- imports */
/** Parse `import … from "x"` text into { source, default, namespace, named: [[imported, local]] }. */
export function parseImport(stmt) {
  const m = /^import\s+([\s\S]*?)\s*from\s*['"]([^'"]+)['"]/.exec(stmt.trim());
  if (!m) {
    const s = /^import\s*['"]([^'"]+)['"]/.exec(stmt.trim()); return s ? { source: s[1], named: [] } : null;
  }
  const spec = m[1];
  const out = { source: m[2], named: [] };
  const ns = /\*\s*as\s+([\w$]+)/.exec(spec); if (ns) out.namespace = ns[1];
  const def = /^([\w$]+)\s*(,|$)/.exec(spec.trim()); if (def) out.default = def[1];
  const braces = /\{([\s\S]*)\}/.exec(spec);
  if (braces) {
    for (const part of braces[1].split(",").map((s) => s.trim()).filter(Boolean)) {
      const [imported, local] = part.split(/\s+as\s+/).map((s) => s.trim());
      out.named.push([imported, local || imported]);
    }
  }
  return out;
}

const SHIM_ICONS = "../shims/react-icons.jsx";
/** Where a Gatsby import resolves in the island, or null to drop it (with the reason). */
export function rewriteImportSource(source) {
  if (/theme\/app\/useStyledDarkMode$/.test(source) || /Sistent\/sistent\.style$/.test(source) || /Sistent\/theme-wrapper$/.test(source)) return { source: "../runtime.jsx" };
  if (/reusecore\/Button$/.test(source)) return { source: "../shims/reusecore-button.jsx" };
  if (/reusecore\/Layout$/.test(source)) return { source: "../shims/reusecore-layout.jsx" };
  if (/^@react-icons\/all-files\/[a-z]+\/[\w]+$/.test(source)) return { source: SHIM_ICONS, iconFrom: source };
  if (/placeholder\/user\.webp$/.test(source)) return { source: "../shims/placeholder-user.js" };
  if (source === "styled-components") return { source: "@emotion/styled" }; // same styled.div`…` API, already bundled by MUI
  if (/^\.\/[\w-]+\.mdx?$/.test(source)) return { drop: "same demo module" };
  if (/^(?:\.|\/)/.test(source)) return { drop: "local module not available to the island" };
  return { source };
}

// MDX globals of src/templates/sistent-component.js (MDXProvider shortcodes) + the Gatsby helpers the docs use.
const GLOBALS = {
  ThemeWrapper: ["../runtime.jsx", "ThemeWrapper"],
  ActionBox: ["../runtime.jsx", "ActionBox"],
  useStyledDarkMode: ["../runtime.jsx", "useStyledDarkMode"],
  SistentThemeProvider: ["@sistent/sistent", "SistentThemeProvider"],
  Button: ["@sistent/sistent", "Button"],
  Row: ["../shims/reusecore-layout.jsx", "Row"],
  Col: ["../shims/reusecore-layout.jsx", "Col"],
  FaArrowRight: [SHIM_ICONS, "FaArrowRight"],
  CodeBlock: ["../shims/code-block.jsx", "CodeBlock"],
};

/* ---------------------------------------------------------------- page transform */
const STATIC_COMPONENTS = { Row: "div", Col: "div" };
const STATIC_CLASS = { Row: "row", Col: "col" };
const isHtmlTag = (n) => /^[a-z][a-z0-9]*$/.test(n);
const pascal = (s) => s.split(/[-_\s]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
export const formatComponentName = (c) => c.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function isCommentExpr(expr) {
  return /^\s*\/\*[\s\S]*\*\/\s*$/.test(expr);
}

/** True when a node renders as plain HTML: html tags / Row / Col with literal attributes and static children. */
function isStatic(node) {
  if (node.text !== undefined) return true;
  if (node.expr !== undefined) return isCommentExpr(node.expr) || !node.expr.trim();
  if (node.name === "CodeBlock") return true;
  if (!isHtmlTag(node.name) && !STATIC_COMPONENTS[node.name]) return false;
  return node.attrs.every((a) => a.key && (a.literal || a.key === "className" && /^\s*["'`][^"'`$]*["'`]\s*$/.test(a.expr)));
}

/** Evaluate a JS expression against the page's data exports (template literals, arrays, objects of strings). */
function evaluate(expr, scope) {
  const names = Object.keys(scope).filter((n) => new RegExp(`(?<![\\w$])${n.replace(/\$/g, "\\$")}(?![\\w$])`).test(expr));

  return Function(...names, `"use strict"; return (${expr});`)(...names.map((n) => scope[n]()));
}

function dataScope(exportsList) {
  const scope = {};
  for (const e of exportsList) {
    const m = /^export\s+const\s+([\w$]+)\s*=\s*([\s\S]*?);?\s*$/.exec(e.code.trim());
    if (!m || !/^[[`'"{]/.test(m[2])) continue;
    let cached; let done = false;
    scope[m[1]] = () => {
      if (!done) {
        done = true; cached = evaluate(m[2], scope);
      } return cached;
    };
  }
  return scope;
}

/**
 * Convert one Sistent MDX body (front matter already removed).
 * @param body   MDX body
 * @param page   'overview' | 'guidance' | 'code'
 * @param opts   { known: Set of names exported by other pages of the component, warn(msg) }
 * @returns { body, exports: [{ name, code }], inline: [{ name, code }], imports: [parsed], demos: [names used] }
 */
export function transformSistentBody(body, page, { warn = () => {}, known = new Set() } = {}) {
  // const lines = body.split("\n");
  const exportsList = [];
  const importsList = [];
  // Pass 1: pull out imports and exports (outside code fences), so data exports are available to CodeBlock.
  let out1 = "";
  let inFence = null;
  let i = 0;
  const text = body;
  while (i < text.length) {
    const eol = text.indexOf("\n", i);
    const line = text.slice(i, eol < 0 ? text.length : eol);
    const fence = /^\s*(`{3,}|~{3,})/.exec(line);
    if (inFence) {
      if (fence && fence[1][0] === inFence[0] && fence[1].length >= inFence.length) inFence = null; out1 += line + "\n"; i += line.length + 1; continue;
    }
    if (fence) {
      inFence = fence[1]; out1 += line + "\n"; i += line.length + 1; continue;
    }
    if (/^<([A-Za-z]|>)/.test(line)) { // JSX block: copy as is (its code samples may contain `import`/`export` lines)
      const node = parseJsx(text, i);
      if (node) {
        out1 += text.slice(i, node.end); i = node.end; continue;
      }
    }
    if (/^import\s/.test(line)) {
      const end = scanStatement(text, i);
      const p = parseImport(text.slice(i, end));
      if (p) importsList.push(p); else warn(`unparsed import: ${line}`);
      i = end; continue;
    }
    if (/^export\s/.test(line)) {
      const end = scanStatement(text, i);
      const code = text.slice(i, end).replace(/\s+$/, "");
      const nm = /^export\s+(?:default\s+)?(?:const|let|var|function\*?|class)\s+([\w$]+)/.exec(code);
      if (!nm) warn(`unrecognized export: ${line.slice(0, 60)}`);
      exportsList.push({ name: nm ? nm[1] : null, code: code.replace(/^export\s+default\s+/, "export ") });
      i = end; continue;
    }
    out1 += line + "\n"; i += line.length + 1;
  }
  const exported = new Set(exportsList.map((e) => e.name).filter(Boolean));
  const scope = dataScope(exportsList);
  const inline = [];
  const demos = [];
  const usedIds = new Map();
  const P = pascal(page);
  const placeholder = (name) => {
    demos.push(name); return `{{< sistent-demo name="${name}" />}}`;
  };

  function demoFor(node, src) {
    const only = node.attrs?.length === 0 && node.selfClosing && (exported.has(node.name) || known.has(node.name));
    if (only) return placeholder(node.name);
    const name = `Inline${P}${inline.length + 1}`;
    const code = src.slice(node.start, node.end);
    inline.push({ name, code: `export const ${name} = () => (\n  ${code}\n);` });
    // A component that only wraps plain HTML (e.g. a styled table container): keep the HTML as the no-JS fallback.
    const deep = (n) => isStatic(n) && n.name !== "CodeBlock" && (n.children || []).every(deep);
    if (node.children?.some((c) => c.name) && node.children.every(deep)) {
      demos.push(name);
      const inner = node.children.map((c) => render(c, src)).filter(Boolean).join("\n");
      return `{{< sistent-demo name="${name}" >}}\n${inner}\n{{< /sistent-demo >}}`;
    }
    return placeholder(name);
  }

  function codeBlock(node) {
    const attr = (k) => node.attrs.find((a) => a.key === k);
    const codeAttr = attr("code") || attr("codeString");
    let code = "";
    if (codeAttr?.literal) code = codeAttr.value;
    else if (codeAttr) {
      try {
        code = String(evaluate(codeAttr.expr, scope));
      } catch (e) {
        warn(`CodeBlock code={${codeAttr.expr.slice(0, 40)}}: ${e.message}`); code = "";
      }
    }
    code = code.replace(/\r\n/g, "\n").replace(/(?:\n[^\S\n]*)+$/, "");
    const lang = attr("language")?.literal ? attr("language").value : "jsx";
    const run = Math.max(2, ...((code.match(/`+/g) || []).map((s) => s.length)));
    const fence = "`".repeat(run + 1);
    const fenced = `\n\n${fence}${lang}\n${code}\n${fence}\n\n`;
    if (!attr("collapsible")) return fenced;
    let id = `toggle-${attr("name")?.value || "code"}`;
    const n = (usedIds.get(id) || 0) + 1; usedIds.set(id, n);
    if (n > 1) id += `-${n}`;
    return `<div class="show-code"><input type="checkbox" id="${escAttr(id)}"><label for="${escAttr(id)}">Show Code</label>${fenced}</div>`;
  }

  function render(node, src) {
    if (node.text !== undefined) {
      const x = node.text.trim();
      return x.replace(/`([^`\n]+)`/g, (_, c) => `<code>${c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>`);
    }
    if (node.expr !== undefined) {
      if (isCommentExpr(node.expr) || !node.expr.trim()) return ""; // `{}` renders nothing
      const wrapped = `<>{${node.expr}}</>`;
      return demoFor({ start: 0, end: wrapped.length, attrs: [{}] }, wrapped);
    }
    if (node.name === "CodeBlock") return codeBlock(node);
    if (!isStatic(node)) return demoFor(node, src);
    const tag = STATIC_COMPONENTS[node.name] || node.name;
    const cls = [];
    if (STATIC_CLASS[node.name]) cls.push(STATIC_CLASS[node.name]);
    const attrs = [];
    for (const a of node.attrs) {
      if (a.key === "className") cls.push(a.literal ? a.value : a.expr.trim().slice(1, -1));
      else if (a.value === true) attrs.push(` ${a.key}`);
      else attrs.push(` ${a.key === "htmlFor" ? "for" : a.key}="${escAttr(a.value)}"`);
    }
    const open = `<${tag}${cls.length ? ` class="${escAttr(cls.join(" "))}"` : ""}${attrs.join("")}>`;
    if (node.selfClosing && !node.children.length) return /^(br|hr|img|input)$/.test(tag) ? open : `${open}</${tag}>`;
    const inner = node.children.map((c) => render(c, src)).filter((s) => s !== "");
    if (inner.every((s) => !s.includes("\n")) && node.children.every((c) => c.text !== undefined || c.name && isHtmlTag(c.name) && !c.children.some((x) => x.name))) {
      return `${open}${inner.join("")}</${tag}>`;
    }
    return `${open}\n${inner.join("\n")}\n</${tag}>`;
  }

  // Pass 2: top-level JSX blocks (lines starting with `<Tag` or `<>`), outside code fences.
  let out = "";
  inFence = null;
  i = 0;
  const t2 = out1;
  while (i < t2.length) {
    const eol = t2.indexOf("\n", i);
    const line = t2.slice(i, eol < 0 ? t2.length : eol);
    const fence = /^\s*(`{3,}|~{3,})/.exec(line);
    if (inFence) {
      if (fence && fence[1][0] === inFence[0] && fence[1].length >= inFence.length) inFence = null; out += line + "\n"; i += line.length + 1; continue;
    }
    if (fence) {
      inFence = fence[1]; out += line + "\n"; i += line.length + 1; continue;
    }
    if (/^<([A-Za-z]|>)/.test(line)) {
      const node = parseJsx(t2, i);
      if (node) {
        const src = t2.slice(node.start, node.end);
        const needs = /<[A-Z>]|\{|className=|`/.test(src);
        out += needs ? render(node, t2).replace(/\n{3,}/g, "\n\n") : src;
        i = node.end; continue;
      }
      warn(`unparsed JSX block: ${line.slice(0, 60)}`);
    }
    out += line + "\n"; i += line.length + 1;
  }
  return { body: out, exports: exportsList.filter((e) => e.name), inline, imports: importsList, demos };
}

/* ---------------------------------------------------------------- collector */
const PAGE_ORDER = { overview: 0, guidance: 1, code: 2 };
const camel = (s) => s.replace(/-+([a-z0-9])/g, (_, c) => c.toUpperCase());

/**
 * Collects the demo code of every converted Sistent page and writes the demo modules.
 *   const c = createSistentCollector({ sourceSha });
 *   c.page(absFile, body, warn) → { body, frontMatter: [lines] }   (called by convertFile for each Sistent doc)
 *   c.write(islandDir)                                              (demos/<component>.jsx + docs.jsx export list)
 */
export function createSistentCollector({ sourceSha = null } = {}) {
  const components = new Map(); // component -> { pages: Map(page -> data), names: Map(name -> code) }

  function page(absFile, rawBody, warn = () => {}) {
    const component = path.basename(path.dirname(absFile));
    const base = path.basename(absFile).replace(/\.mdx?$/, "");
    const pageType = base === "index" ? "overview" : base;
    const comp = components.get(component) || { pages: new Map(), names: new Map(), dir: path.dirname(absFile) };
    components.set(component, comp);
    // names the other pages export (navigation-navbar/code.mdx imports demos from ./index.mdx)
    const known = new Set();
    for (const f of fs.readdirSync(comp.dir).filter((f) => /\.mdx?$/.test(f) && f !== path.basename(absFile))) {
      for (const m of fs.readFileSync(path.join(comp.dir, f), "utf8").matchAll(/^export\s+(?:const|function)\s+([\w$]+)/gm)) known.add(m[1]);
    }
    const r = transformSistentBody(rawBody, pageType, { warn, known });
    // Same name exported by two pages: identical code is kept once, different code gets a page suffix.
    let body = r.body;
    const renames = [];
    const norm = (s) => s.replace(/\s+/g, " ").trim();
    const pageExports = [];
    for (const e of r.exports) {
      const prev = comp.names.get(e.name);
      if (prev === undefined) {
        comp.names.set(e.name, norm(e.code)); pageExports.push(e); continue;
      }
      if (prev === norm(e.code)) continue;
      const to = `${e.name}_${pageType}`;
      renames.push([e.name, to]);
      comp.names.set(to, norm(e.code));
      pageExports.push(e);
    }
    const rename = (s) => renames.reduce((acc, [from, to]) => acc.replace(new RegExp(`(?<![\\w$.'"])${from.replace(/\$/g, "\\$")}(?![\\w$'"])`, "g"), to), s);
    const exportsOut = pageExports.map((e) => ({ ...e, code: rename(e.code) }));
    const inlineOut = r.inline.map((e) => ({ ...e, code: rename(e.code) }));
    for (const [from, to] of renames) body = body.split(`name="${from}"`).join(`name="${to}"`);
    comp.pages.set(pageType, { file: path.basename(absFile), exports: exportsOut, inline: inlineOut, imports: r.imports });
    const siblings = fs.readdirSync(comp.dir).filter((f) => /\.mdx?$/.test(f)).map((f) => (f.startsWith("index.") ? "overview" : f.replace(/\.mdx?$/, "")));
    const tabs = ["overview", "guidance", "code"].filter((x) => siblings.includes(x));
    return { body, component, pageType, tabs, demos: r.demos.map((d) => renames.find(([f]) => f === d)?.[1] || d) };
  }

  function moduleSource(component, comp) {
    const imports = new Map(); // source -> { default, namespace, named: Map(imported -> local) }
    const locals = new Map(); // local -> source
    const icons = new Set();
    const add = (source, kind, imported, local, from) => {
      if (locals.has(local) && locals.get(local) !== source) return `import conflict: ${local} from ${source} and ${locals.get(local)}`;
      locals.set(local, source);
      const e = imports.get(source) || { named: new Map() };
      imports.set(source, e);
      if (kind === "default" && e.default && e.default !== local) {
        if (!(e.aliases ||= []).includes(local)) e.aliases.push(local);
      } else if (kind === "default") {
        // user1…user4 from one image
        e.default = local;
      } else if (kind === "namespace") {
        e.namespace = local;
      }  else {
        e.named.set(imported, local);
      }
      if (from) icons.add(imported);
      return null;
    };
    const problems = [];
    const pages = [...comp.pages.entries()].sort((a, b) => PAGE_ORDER[a[0]] - PAGE_ORDER[b[0]]);
    for (const [, p] of pages) {
      for (const imp of p.imports) {
        const r = rewriteImportSource(imp.source);
        if (r.drop) continue;
        if (r.iconFrom) {
          for (const [im, lo] of imp.named) {
            const x = add(r.source, "named", im, lo, r.iconFrom); if (x) problems.push(x);
          } continue;
        }
        if (imp.default) {
          const x = add(r.source, "default", "default", imp.default); if (x) problems.push(x);
        }
        if (imp.namespace) {
          const x = add(r.source, "namespace", "*", imp.namespace); if (x) problems.push(x);
        }
        for (const [im, lo] of imp.named) {
          const x = add(r.source, "named", im, lo); if (x) problems.push(x);
        }
      }
    }
    const bodyParts = [];
    for (const [pg, p] of pages) {
      const chunk = [...p.exports.map((e) => e.code), ...p.inline.map((e) => e.code)].join("\n\n");
      if (chunk) bodyParts.push(`// --- ${p.file} (${pg}) ---\n${chunk}`);
    }
    const code = bodyParts.join("\n\n");
    const declared = new Set([...locals.keys(), ...[...code.matchAll(/^export\s+(?:const|function)\s+([\w$]+)/gm)].map((m) => m[1])]);
    for (const [name, [source, imported]] of Object.entries(GLOBALS)) {
      if (declared.has(name) || !new RegExp(`(?<![\\w$.])${name}(?![\\w$])`).test(code)) continue;
      add(source, "named", imported, name, source === SHIM_ICONS ? name : null);
    }
    if (!locals.has("React")) add("react", "default", "default", "React");
    const order = (s) => (s === "react" ? 0 : s.startsWith("@") || !s.startsWith(".") ? 1 : 2);
    const lines = [...imports.entries()].sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0])).map(([source, e]) => {
      const parts = [];
      if (e.default) parts.push(e.default);
      const named = [...e.named.entries()].map(([im, lo]) => (im === lo ? im : `${im} as ${lo}`));
      if (named.length) parts.push(`{ ${named.join(", ")} }`);
      const ns = e.namespace ? `import * as ${e.namespace} from "${source}";` : ""; // can't share a clause with { named }
      const more = (e.aliases || []).map((x) => `import ${x} from "${source}";`);
      return [ns, parts.length ? `import ${parts.join(", ")} from "${source}";` : "", ...more].filter(Boolean).join("\n");
    });
    const files = pages.map(([, p]) => p.file).join(", ");
    const head = [
      `// Sistent demos for /projects/sistent/components/${component}/, generated by scripts/migrate-mdx.mjs (Sistent mode)`,
      `// from src/collections/sistent/components/${component}/{${files}}${sourceSha ? ` at ${sourceSha.slice(0, 10)}` : ""}.`,
      "// Exports are verbatim from the MDX; Inline* demos are the inline JSX the converter replaced with placeholders.",
      "/* eslint-disable */",
    ];
    return { source: `${head.join("\n")}\n${lines.join("\n")}\n\n${code}\n`, problems, icons };
  }

  function write(islandDir, { dryRun = false } = {}) {
    const demosDir = path.join(islandDir, "demos");
    const written = [];
    const problems = [];
    const icons = new Set();
    for (const [component, comp] of [...components.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const m = moduleSource(component, comp);
      m.problems.forEach((p) => problems.push(`${component}: ${p}`));
      m.icons.forEach((x) => icons.add(x));
      if (!m.source.includes("export ")) continue;
      written.push(component);
      if (!dryRun) {
        fs.mkdirSync(demosDir, { recursive: true }); fs.writeFileSync(path.join(demosDir, `${component}.jsx`), m.source);
      }
    }
    const entry = path.join(islandDir, "docs.jsx");
    if (!dryRun && fs.existsSync(entry)) {
      const text = fs.readFileSync(entry, "utf8");
      const b = text.indexOf("\n", text.indexOf("// demos:begin")) + 1;
      const e = text.indexOf("// demos:end");
      if (b > 0 && e > b) {
        const list = written.map((c) => `export * as ${camel(c)} from "./demos/${c}.jsx";`).join("\n");
        fs.writeFileSync(entry, `${text.slice(0, b)}${list}\n${text.slice(e)}`);
      }
    }
    return { written, problems, icons: [...icons].sort() };
  }

  return { page, write, components };
}

/** Front matter lines for a converted Sistent page (appended by convertFrontMatter's caller). */
export function sistentFrontMatter({ component, pageType, tabs, name, published, demos = [] }) {
  const base = `/projects/sistent/components/${component}/`;
  const lines = ["type: sistent", "sistent:", "  group: components", `  component: ${component}`];
  if (pageType === "overview" && name && published) lines.push(`  name: ${JSON.stringify(name)}`);
  lines.push(`  heading: ${JSON.stringify(formatComponentName(component))}`, `  tab: ${pageType}`, `  tabs: [${tabs.join(", ")}]`, `  base: ${base}`, `  demos: ${component}`);
  if (demos.length) lines.push("  baseline: true"); // demos mount SistentThemeProvider → CssBaseline on live
  return lines;
}
