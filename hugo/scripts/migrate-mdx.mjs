#!/usr/bin/env node
/**
 * migrate-mdx.mjs — Gatsby MDX → Hugo Markdown converter.
 *
 * Zero dependencies (Node >= 18). Safe by default: use --dry-run first.
 *
 *   node scripts/migrate-mdx.mjs --src ../src/collections --src ../content-learn --dest content --dry-run \
 *        --report report.json --report-md docs/CONVERTER_REPORT.md
 *   node scripts/migrate-mdx.mjs --src ../src/collections --dest content --only integrations,members \
 *        --progress data/migration.json --source-sha "$(git rev-parse master)"
 *
 * What it does
 *   1. URLs: every page gets an explicit `url:` computed from gatsby-node.js (onCreateNode + createPages),
 *      so Hugo never guesses. Documents Gatsby builds no page for get `draft: true` (unpublished) or
 *      `build: { render: never }` (collection has no pages). Duplicate URLs abort the run.
 *   2. Layout: `index.mdx` → `index.md` (leaf bundle), or `_index.md` (branch bundle) when the folder holds
 *      more pages. A lone document in a folder becomes that folder's `index.md`; other documents that need
 *      images become `<name>/index.md`.
 *   3. Images: relative paths in front matter and body resolve to the page bundle. Files outside the bundle
 *      are copied into it; a front-matter file used by >= SHARED_MIN documents goes once to assets/images/.
 *   4. Body: strips imports, unwraps layout wrappers, turns <Link> into links, <Code> into fenced code and the
 *      components in COMPONENTS into shortcodes (see docs/CONVERTER_REPORT.md for the rules).
 *   5. Anything it cannot convert is flagged with a <!-- TODO(mdx) --> marker AND a report entry.
 * Running it twice on the same source gives byte-identical output.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const posix = path.posix;
export const SHARED_MIN = 10;
const ASSET_EXT = /\.(png|jpe?g|gif|svg|webp|avif|ico|pdf|mp4|webm|mov|mp3)$/i;
const SKIP_EXT = /\.(jsx?|tsx?|mjs|cjs)$/i;

/* ---------------------------------------------------------------- slugify (port of src/utils/slugify.js) */
export const slugify = (text) => String(text).toLowerCase()
  .replace(/\s+/g, '-')
  .replace(/[^\w-]+/g, '')
  .replace(/--+/g, '-')
  .replace(/^-+/, '')
  .replace(/-+$/, '');

/* ---------------------------------------------------------------- component map */
// React children become .Inner of a paired shortcode; props become snake_case params.
export const COMPONENTS = {
  Button:             { shortcode: 'button', text: true, alias: { to: 'url', href: 'url', link: 'url' } },
  CTA_FullWidth:      { shortcode: 'cta-fullwidth' },
  Terminal:           { shortcode: 'terminal', paired: true, bodyAttr: 'code' },
  Accordion:          { shortcode: 'accordion', paired: true },
  AccordionItem:      { shortcode: 'accordion-item', paired: true },
  Card:               { shortcode: 'card', paired: true },
  Blockquote:         { shortcode: 'blockquote', selfClose: true },
  BlockquoteAlt:      { shortcode: 'blockquote', selfClose: true, params: { variant: 'alt' } },
  InlineQuotes:       { shortcode: 'blockquote', selfClose: true, params: { variant: 'inline' } },
  Callout:            { shortcode: 'callout', selfClose: true },
  MeetTheMaintainer:  { shortcode: 'meet-the-maintainer', paired: true },
  PlaygroundCTA:      { shortcode: 'playground-cta' },
  DockerExtensionCTA: { shortcode: 'docker-extension-cta' },
  MesheryDesignEmbed: { shortcode: 'meshery-embed' }, // Phase 4 · meshery-embed implements it
  Code:               { fence: true },
  CodeBlock:          { fence: true },
  Link:               { link: true },
};
// Layout wrappers: the Hugo layout supplies their styling, so only the children are kept.
export const UNWRAP = new Set(['BlogWrapper', 'ResourcesWrapper', 'NewsWrapper', 'ProgramsWrapper', 'CareerWrapper',
  'BookWrapper', 'EventWrapper', 'ProjectWrapper', 'ChapterStyle', 'Container', 'Row', 'Col', 'React.Fragment']);
// Per-collection rules. Sistent pages are live MUI demos (P4-08): no component mapping there.
export const COLLECTION_RULES = { sistent: { components: false } };
// Where each source collection lands under --dest (default: same name).
export const COLLECTION_DEST = { 'content-learn': 'learn/learning-paths' };
// Who owns the remaining warnings (docs/CONVERTER_REPORT.md).
export const OWNERS = {
  blog: 'Phase 3 · Blog', news: 'Phase 3 · News', events: 'Phase 3 · Events', resources: 'Phase 3 · Resources',
  handbook: 'Phase 3 · Community handbook', programs: 'Phase 3 · Programs and careers', careers: 'Phase 3 · Programs and careers',
  members: 'P3-06 · Members', integrations: 'P3-05 · Meshery integrations', 'content-learn': 'P3-09 · Learn',
  workshops: 'P3-09 · Learn', 'kanvas-labs': 'P3-09 · Learn', 'service-mesh-books': 'P3-09 · Learn',
  'service-mesh-workshops': 'P3-09 · Learn', projects: 'Phase 3 · Hand-written pages: Learn, projects and landscape',
  'use-cases': 'Phase 3 · Hand-written pages: home, Meshery, Kanvas', sistent: 'P4-08 · Sistent component docs',
};
const COMPONENT_OWNERS = { MesheryDesignEmbed: 'Phase 4 · meshery-embed', CommonForm: 'P4-02 · Forms', PositionApply: 'P4-02 · Forms',
  ContentForm: 'P4-02 · Forms' };
const DROP_ATTRS = new Set(['className', 'class', 'style', 'key', 'ref']);

/* ---------------------------------------------------------------- hand-ported files (P1-06)
 * These MDX files define components or data with `export`. Their data lives in hugo/data/…, their
 * components became shortcodes; `replace` turns the JSX into shortcode calls, `assets` are copied into the bundle.
 */
export const HAND_PORTS = {
  'handbook/about/index.mdx': {
    replace: [[/<JourneySection\s*\/>/, '{{< newcomers-journey >}}']],
    assets: ['../../../sections/Community/Newcomers-guide/long-arrow.svg'],
  },
  'handbook/faq/index.mdx': {
    replace: [[/<HandbookFaqAccordion[^>]*\/>/, '{{< handbook-faq >}}']],
  },
  'handbook/mentorship-programs/index.mdx': {
    replace: [[/\{data\.map\([\s\S]*\}\)\}/, '{{< mentorship-programs >}}']],
    assets: 'from-data:handbook/mentorship_programs.yaml',
  },
  'handbook/repository-overview/index.mdx': {
    replace: [[/\{frontendProjects\.map\([\s\S]*?\n\}\)\}/, '{{< repository-overview category="frontend" >}}'],
      [/\{backendProjects\.map\([\s\S]*?\n\}\)\}/, '{{< repository-overview category="backend" >}}']],
    assets: 'from-data:handbook/repositories.yaml',
  },
  'handbook/recognition/index.mdx': {
    replace: [[/<div style=\{tableWrap\}>\n[\s\S]*?\n<\/div>/, (m) => [...m.matchAll(/<h4>([^<]+)<\/h4>[\s\S]*?\{(activity|projects|specials)\.map/g)]
      .map(([, h, g]) => `#### ${h}\n\n{{< recognition-badges group="${{ activity: 'activity', projects: 'project', specials: 'special-recognition' }[g]}" >}}`).join('\n\n')],
    [/ style=\{recognitionsstyle\}/, '']],
    assets: 'from-data:handbook/badges.yaml',
  },
  'programs/lfx-2021/lfx-2021.mdx': { replace: [[/<LfxLogoImage\s*\/>/, '{{< themed-image light="Linux_Foundation_logo.svg" dark="lfx-white.svg" alt="LFX logo" >}}']] },
  'programs/lfx-2022/lfx-2022.mdx': { replace: [[/<LfxLogoImage\s*\/>/, '{{< themed-image light="Linux_Foundation_logo.svg" dark="lfx-white.svg" alt="LFX logo" >}}']] },
  'programs/lfx-2026/lfx-2026.mdx': { replace: [[/<LfxLogoImage\s*\/>/, '{{< themed-image light="Linux_Foundation_logo.svg" dark="lfx-white.svg" alt="LFX logo" class="lfx_logo" >}}']] },
  'programs/sca-contributhon/index.mdx': { replace: [[/<ThemedScaLogo\s*\/>/, '{{< themed-image light="sca.svg" dark="sca-dark.svg" alt="She Code Africa logo" class="sca_logo" >}}']] },
};

/* ---------------------------------------------------------------- front matter (minimal YAML reader) */
/** Read a top-level scalar from YAML front matter text. Returns undefined when absent, null when empty. */
export function fmGet(fm, key) {
  const lines = fm.split('\n');
  const re = new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:(.*)$`);
  for (let i = 0; i < lines.length; i++) {
    const m = re.exec(lines[i]);
    if (!m) continue;
    let v = m[1].trim();
    if (v[0] === '"') { const e = /^"((?:[^"\\]|\\.)*)"/.exec(v); return e ? e[1].replace(/\\(["\\/])/g, '$1').replace(/\\n/g, '\n') : v; }
    if (v[0] === "'") { const e = /^'((?:[^']|'')*)'/.exec(v); return e ? e[1].replace(/''/g, "'") : v; }
    v = v.replace(/\s+#.*$/, '').replace(/^#.*$/, '');
    if (v === '>' || v === '|' || v === '>-' || v === '|-' || v === '') {
      const more = [];
      for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]); j++) more.push(lines[j].trim());
      if (!more.length) return null;
      return more.join(v.startsWith('|') ? '\n' : ' ');
    }
    for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]) && !/^\s*-\s/.test(lines[j]); j++) v += ' ' + lines[j].trim();
    return v;
  }
  return undefined;
}
const isTrue = (v) => v === 'true' || v === 'True' || v === 'TRUE'; // js-yaml 3 (gray-matter) booleans
const yamlStr = (s) => (/^[\w/.-]+$/.test(s) && !/^(true|false|null|yes|no|~|\d[\d.]*)$/i.test(s) ? s : JSON.stringify(s));

/* ---------------------------------------------------------------- URL rules (port of gatsby-node.js) */
const PUBLISHED_ONLY = new Set(['blog', 'resources', 'news', 'service-mesh-books', 'events', 'programs', 'careers', 'members', 'integrations']);
const ALWAYS_PAGES = new Set(['handbook', 'workshops', 'kanvas-labs', 'sistent', 'content-learn']);

const normUrl = (p) => { const n = posix.normalize('/' + p).replace(/\/+$/, ''); return `${n}/`; };

/**
 * Compute the live URL of a document, exactly as gatsby-node.js does.
 * @param collection  first folder under src/collections (or "content-learn")
 * @param rel         path relative to the collection folder, POSIX separators
 * @param fm          front matter text
 * @returns {{url: string|null, reason?: string, fields: object, derived: Array<{url, kind}>, slug: string}}
 */
export function gatsbyRoute(collection, rel, fm) {
  const get = (k) => fmGet(fm, k);
  const fields = {};
  const derived = [];
  if (collection === 'content-learn') {
    const { dir, name } = posix.parse(rel);
    const p = name === 'index' ? dir : posix.join(dir, name);
    const parts = p.split('/').filter(Boolean);
    const type = ['learnpath', 'course', 'section', 'chapter'][parts.length - 1];
    if (!type) return { url: null, reason: 'no-page', fields, derived, slug: '' };
    const [learnpath, course, section, chapter] = parts;
    Object.assign(fields, { learnpath, course, section, chapter, pageType: type });
    for (const k of Object.keys(fields)) if (fields[k] === undefined) delete fields[k];
    return { url: normUrl(`learn/learning-paths/${p}`), fields, derived, slug: `/learn/learning-paths/${p}` };
  }
  const title = get('title');
  const permalink = get('permalink');
  const published = isTrue(get('published'));
  const sl = (v, what) => { if (v === undefined || v === null) throw new Error(`missing "${what}" (Gatsby's slugify would crash)`); return slugify(v); };
  let slug = '';
  if (permalink) slug = `/${collection}/${permalink}`;
  else {
    switch (collection) {
      case 'blog': case 'resources': if (published) slug = `/${collection}/${sl(get('category'), 'category')}/${sl(title, 'title')}`; break;
      case 'news': slug = `/company/${collection}/${sl(title, 'title')}`; break;
      case 'service-mesh-books': case 'workshops': case 'kanvas-labs': slug = `/learn/${collection}/${sl(title, 'title')}`; break;
      case 'members': if (published) slug = `/community/members/${sl(get('name'), 'name')}`; break;
      case 'handbook': slug = `/community/handbook/${sl(title, 'title')}`; break;
      case 'events': if (title) slug = `/community/events/${slugify(title)}`; break;
      case 'sistent': {
        const parts = rel.split('/');
        const component = parts[parts.length - 2];
        const file = posix.parse(rel).name;
        slug = `/projects/sistent/components/${component}${file === 'index' ? '' : `/${file}`}`;
        Object.assign(fields, { componentName: component, pageType: file === 'index' ? 'overview' : file });
        break;
      }
      default: slug = `/${collection}/${sl(title, 'title')}`;
    }
  }
  const hasPage = ALWAYS_PAGES.has(collection) || (PUBLISHED_ONLY.has(collection) && published);
  if (!hasPage) return { url: null, reason: PUBLISHED_ONLY.has(collection) ? 'unpublished' : 'no-page', fields, derived, slug };
  if (!slug) return { url: null, reason: 'no-slug', fields, derived, slug };
  const pagePath = collection === 'integrations' ? `/cloud-native-management/meshery${slug}` : slug;
  if (collection === 'members' && isTrue(get('executive_bio'))) derived.push({ url: normUrl(`${slug}/bio`), kind: 'executive-bio' });
  if (collection === 'integrations') fields.screenshots = `_images/${slug.split('/')[2]}`;
  return { url: normUrl(pagePath), fields, derived, slug };
}

/* ---------------------------------------------------------------- tag scanner */
const isWs = (c) => c === ' ' || c === '\n' || c === '\t' || c === '\r';

/** Unescape a JS string literal body (template literals and "…"/'…' inside {}). */
const unescapeJs = (s) => s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, (_, e) => {
  if (e[0] === 'u') return String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ''), 16));
  if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
  return { n: '\n', t: '\t', r: '\r', '\n': '' }[e] ?? e;
});

/** Parse an opening tag starting at text[start] === '<'. Returns null if malformed. */
export function parseOpenTag(text, start) {
  let i = start + 1;
  const nm = /^[A-Za-z_][\w.]*/.exec(text.slice(i, i + 200));
  if (!nm) return null;
  const name = nm[0];
  i += name.length;
  const attrs = [];
  const problems = [];
  while (i < text.length) {
    while (isWs(text[i])) i++;
    if (text.startsWith('/>', i)) return { name, attrs, problems, end: i + 2, selfClosing: true };
    if (text[i] === '>') return { name, attrs, problems, end: i + 1, selfClosing: false };
    if (text[i] === '{') { // {...spread}
      const [raw, next] = readBraces(text, i);
      attrs.push({ key: '', value: raw, literal: false, spread: true });
      problems.push(`spread/expression attribute ${raw.slice(0, 40)}`);
      i = next; continue;
    }
    const an = /^[$@\w:.-]+/.exec(text.slice(i, i + 100));
    if (!an) return null;
    const key = an[0]; i += key.length;
    while (isWs(text[i])) i++;
    if (text[i] !== '=') { attrs.push({ key, value: 'true', literal: true, bare: true }); continue; }
    i++; while (isWs(text[i])) i++;
    if (text[i] === '"' || text[i] === "'") {
      const q = text[i]; const j = text.indexOf(q, i + 1);
      if (j === -1) return null;
      attrs.push({ key, value: text.slice(i + 1, j), literal: true, raw: text.slice(i, j + 1) }); i = j + 1;
    } else if (text[i] === '{') {
      const [raw, next] = readBraces(text, i);
      const inner = raw.slice(1, -1).trim();
      const str = /^(["'`])([\s\S]*)\1$/.exec(inner);
      if (str && !(str[1] === '`' && str[2].includes('${')) && !new RegExp(`(?<!\\\\)${str[1]}`).test(str[2])) attrs.push({ key, value: unescapeJs(str[2]), literal: true, raw });
      else if (/^(-?\d+(\.\d+)?|true|false)$/.test(inner)) attrs.push({ key, value: inner, literal: true, raw });
      else if (/^withPrefix\((["'])[^"'`]*\1\)$/.test(inner)) attrs.push({ key, value: inner.slice(12, -2), literal: true, raw });
      else attrs.push({ key, value: inner, literal: false, raw });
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
    if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return [text.slice(i, j + 1), j + 1];
  }
  return [text.slice(i), text.length];
}

/** Find the matching </Name> for an open tag whose body starts at `from`. */
function findClose(text, from, name) {
  let depth = 1, i = from;
  const open = new RegExp(`<${name.replace(/\./g, '\\.')}(?![\\w.])`, 'g');
  const close = `</${name}>`;
  while (i < text.length) {
    open.lastIndex = i;
    const o = open.exec(text);
    const c = text.indexOf(close, i);
    if (c === -1) return null;
    if (o && o.index < c) {
      const t = parseOpenTag(text, o.index);
      if (!t) { i = o.index + 1; continue; }
      if (!t.selfClosing) depth++;
      i = t.end;
    } else {
      if (--depth === 0) return { start: c, end: c + close.length };
      i = c + close.length;
    }
  }
  return null;
}

/* ---------------------------------------------------------------- formatting helpers */
export const snake = (s) => s.replace(/^\$/, '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/-/g, '_').toLowerCase();

function fmtValue(v) {
  const flat = String(v).replace(/\s*\n\s*/g, ' ').trim();
  if (!flat.includes('"')) return `"${flat}"`;
  if (!flat.includes('`')) return `\`${flat}\``;
  return `"${flat.replace(/"/g, '&quot;')}"`;
}

/** Remove the common indentation of a block (MDX ignores it; Markdown would turn it into code). */
export function dedent(text) {
  const lines = text.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)[0].length));
  return Number.isFinite(ind) ? lines.map((l) => l.slice(Math.min(ind, /^[ \t]*/.exec(l)[0].length))).join('\n') : '';
}

const lineStart = (text, i) => text.lastIndexOf('\n', i - 1) + 1;
/** True when position i sits in a block Goldmark treats as raw HTML (Markdown inside would not render). */
function inHtmlBlock(text, i) {
  const para = text.lastIndexOf('\n\n', i);
  const first = text.slice(para === -1 ? 0 : para + 2, i).replace(/^\s*\n/, '');
  return /^\s{0,3}<\/?[a-z]/.test(first);
}

const CSS_UNITLESS = new Set(['opacity', 'z-index', 'font-weight', 'line-height', 'flex', 'flex-grow', 'flex-shrink', 'order', 'zoom']);
/** JSX style object → CSS text, or null when it holds expressions. */
function styleToCss(expr) {
  const body = expr.trim().replace(/^\{|\}$/g, '').trim();
  if (!body) return '';
  const out = [];
  for (const part of body.split(/,(?=(?:[^"'`]*["'`][^"'`]*["'`])*[^"'`]*$)/)) {
    if (!part.trim()) continue;
    const m = /^\s*["']?([\w-]+)["']?\s*:\s*(?:(["'`])([^"'`]*)\2|(-?\d+(?:\.\d+)?))\s*$/.exec(part);
    if (!m) return null;
    const prop = m[1].replace(/([A-Z])/g, '-$1').toLowerCase();
    const val = m[3] ?? (Number(m[4]) === 0 || CSS_UNITLESS.has(prop) ? m[4] : `${m[4]}px`);
    out.push(`${prop}: ${val}`);
  }
  return out.join('; ');
}

/* ---------------------------------------------------------------- body conversion */
/** Rewrite JSX-only attributes on lowercase HTML tags (className, style objects, {imported image}). */
function fixHtmlTags(text, ctx) {
  let out = '', i = 0;
  const re = /<([a-z][\w-]*)(?=[\s/>])/g;
  while (true) {
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) { out += text.slice(i); break; }
    const tag = parseOpenTag(text, m.index);
    if (!tag) { out += text.slice(i, m.index + 1); i = m.index + 1; continue; }
    const needs = tag.attrs.some((a) => a.key === 'className' || a.key === 'htmlFor' || a.spread || (a.raw && a.raw[0] === '{'));
    const refs = tag.attrs.some((a) => (a.key === 'src' || a.key === 'href' || a.key === 'poster') && a.literal && ctx.isRef(a.value));
    if (!needs && !refs) { out += text.slice(i, tag.end); i = tag.end; continue; }
    const parts = [];
    for (const a of tag.attrs) {
      if (a.spread) { ctx.warn(`<${tag.name}>: dropped spread attribute ${a.value.slice(0, 40)}`); continue; }
      const key = { className: 'class', htmlFor: 'for' }[a.key] ?? a.key;
      if (a.bare) { parts.push(key); continue; }
      let v = a.value;
      if (!a.literal) {
        if (a.key === 'style') { const css = styleToCss(v); if (css === null) { ctx.warn(`<${tag.name}>: dropped non-literal style ${v.slice(0, 40)}`); continue; } v = css; }
        else if (ctx.imports.has(v)) v = ctx.asset(ctx.imports.get(v));
        else if (/^on[A-Z]/.test(a.key)) { ctx.warn(`<${tag.name}>: dropped event handler "${a.key}"`); continue; }
        else { ctx.warn(`<${tag.name}>: non-literal expression for "${a.key}"`); parts.push(`${key}=${a.raw}`); continue; }
      } else if ((key === 'src' || key === 'href' || key === 'poster') && ctx.isRef(v)) v = ctx.ref(v);
      parts.push(`${key}="${String(v).replace(/"/g, '&quot;')}"`);
    }
    out += text.slice(i, m.index) + `<${tag.name}${parts.length ? ' ' + parts.join(' ') : ''}${tag.selfClosing ? ' />' : '>'}`;
    i = tag.end;
  }
  return out;
}

function buildShortcode(spec, tag, children, ctx) {
  const attrs = new Map(Object.entries(spec.params || {}));
  for (const a of tag.attrs) {
    if (a.spread) continue;
    if (DROP_ATTRS.has(a.key)) { ctx.count('droppedAttrs'); continue; }
    const key = spec.alias?.[a.key.replace(/^\$/, '')] ?? snake(a.key);
    let v = a.value;
    if (!a.literal) {
      if (ctx.imports.has(v)) v = ctx.asset(ctx.imports.get(v));
      else { ctx.warn(`<${tag.name}>: non-literal expression for "${a.key}"`); }
    } else if (/(^|_)(image|icon|src|thumbnail)$/.test(key) && ctx.isRef(v)) v = ctx.ref(v);
    attrs.set(key, v);
  }
  let body = children ? dedent(children) : '';
  if (spec.bodyAttr && attrs.has(spec.bodyAttr)) { body = attrs.get(spec.bodyAttr); attrs.delete(spec.bodyAttr); }
  if (spec.text && body && !attrs.has('text')) { attrs.set('text', body.replace(/\s+/g, ' ')); body = ''; }
  const attrStr = [...attrs].map(([k, v]) => `${k}=${fmtValue(v)}`).join(' ');
  const head = `${spec.shortcode}${attrStr ? ' ' + attrStr : ''}`;
  if (spec.paired || body.trim()) {
    if (!spec.paired && !spec.selfClose && body.trim()) ctx.warn(`<${tag.name}> had children; emitted paired shortcode — make sure layouts/shortcodes/${spec.shortcode}.html uses .Inner`);
    return `{{< ${head} >}}\n${body}\n{{< /${spec.shortcode} >}}`;
  }
  return spec.selfClose ? `{{< ${head} />}}` : `{{< ${head} >}}`;
}

function buildFence(tag, ctx, out) {
  const a = Object.fromEntries(tag.attrs.filter((x) => !x.spread).map((x) => [x.key, x]));
  const src = a.codeString ?? a.code;
  if (!src || !src.literal) { ctx.warn(`<${tag.name}>: code is not a literal; left as-is`); return null; }
  const lang = a.language?.literal ? a.language.value : 'jsx';
  const code = src.value.replace(/(?:\r?\n[^\S\r\n]*)+$/, '');
  const indent = /[ \t]*$/.exec(out)[0];
  const ticks = '`'.repeat(Math.max(3, ...(code.match(/`+/g) || []).map((t) => t.length + 1)));
  const lines = [`${ticks}${lang}`, ...code.split('\n'), ticks].map((l, n) => (n ? indent : '') + l);
  return { text: `\n\n${indent}${lines.join('\n')}\n\n`, trimOut: true };
}

function buildLink(tag, children, ctx, text, at) {
  const attrs = tag.attrs.filter((x) => !x.spread && !DROP_ATTRS.has(x.key));
  let to = attrs.find((x) => x.key === 'to' || x.key === 'href');
  if (to && !to.literal && ctx.imports.has(to.value)) to = { ...to, value: ctx.asset(ctx.imports.get(to.value)), literal: true };
  if (!to || !to.literal) { ctx.warn(`<Link>: non-literal "to"; left as-is`); return null; }
  const rest = attrs.filter((x) => x !== to && x.literal);
  const inner = children.trim();
  const href = to.value;
  const plain = !/[<{\n]/.test(inner) && !/\n\s*\n/.test(children);
  if (plain && inner && !rest.length && !/[\s()<>]/.test(href) && !inHtmlBlock(text, at)) {
    return `[${inner.replace(/\s+/g, ' ').replace(/([[\]])/g, '\\$1')}](${href})`;
  }
  const extra = rest.map((x) => ` ${x.key}="${x.value.replace(/"/g, '&quot;')}"`).join('');
  return `<a href="${href.replace(/"/g, '&quot;')}"${extra}>${children.replace(/^\s+|\s+$/g, (s) => (s.includes('\n') ? '\n' : s))}</a>`;
}

function convertSegment(text, ctx) {
  let out = '', i = 0;
  const re = /<([A-Z][\w.]*)(?![\w.])/g;
  while (true) {
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) { out += text.slice(i); break; }
    out += text.slice(i, m.index);
    const name = m[1];
    const tag = parseOpenTag(text, m.index);
    if (!tag) { ctx.warn(`could not parse <${name}> tag; left as-is`); out += '<'; i = m.index + 1; continue; }
    const spec = ctx.mapComponents ? COMPONENTS[name] : undefined;
    const unwrap = ctx.mapComponents && UNWRAP.has(name);
    if (!spec && !unwrap && ctx.imports.has(name)) { // import Logo from "./logo.svg" … <Logo />
      const alt = tag.attrs.find((x) => x.key === 'alt' && x.literal)?.value ?? '';
      ctx.component('img');
      out += `<img src="${ctx.asset(ctx.imports.get(name))}" alt="${alt.replace(/"/g, '&quot;')}" />`;
      i = tag.selfClosing ? tag.end : (findClose(text, tag.end, name)?.end ?? tag.end);
      continue;
    }
    if (!spec && !unwrap) {
      ctx.unknown(name);
      const marker = `<!-- TODO(mdx): unconverted component <${name}> -->\n`;
      const prev = /\u0000(\d+)\u0000\n$/.exec(out); // marker already there from an earlier run?
      if (!(prev && ctx.masked?.[+prev[1]] === marker.trim())) out += marker;
      out += text.slice(m.index, tag.end); i = tag.end; continue;
    }
    let children = '', end = tag.end;
    if (!tag.selfClosing) {
      const c = findClose(text, tag.end, name);
      if (!c) { ctx.warn(`<${name}> has no closing tag; left as-is`); out += text.slice(m.index, tag.end); i = tag.end; continue; }
      children = convertSegment(text.slice(tag.end, c.start), ctx);
      end = c.end;
    }
    let rep;
    if (unwrap) rep = { text: dedent(children) };
    else if (spec.fence) rep = buildFence(tag, ctx, out);
    else if (spec.link) { const s = buildLink(tag, children, ctx, text, m.index); rep = s === null ? null : { text: s }; }
    else {
      tag.attrs.filter((a) => a.spread).forEach((a) => ctx.warn(`<${name}>: spread/expression attribute ${a.value.slice(0, 40)}`));
      rep = { text: buildShortcode(spec, tag, children, ctx) };
    }
    if (!rep) { out += text.slice(m.index, tag.end); i = tag.end; continue; }
    ctx.component(unwrap ? `${name} (unwrapped)` : name);
    if (rep.trimOut) out = out.replace(/[ \t]+$/, '');
    out += rep.text;
    i = end;
  }
  return out;
}

const IMPORT_RE = /^import\s+((?:(?!\nimport\s)[\s\S])*?)\s+from\s+['"]([^'"]+)['"]\s*;?[ \t]*(?:\r?\n|$)/gm;
const BLOCK_TAGS = 'div|section|article|aside|details|blockquote|center|header|footer|main|figure|nav';

/** Strip `export …` statements (hand-ported files only): a one-liner, or up to the closing bracket in column 0. */
function stripExports(t) {
  const out = [];
  let skipping = false;
  for (const line of t.split('\n')) {
    if (skipping) { if (/^[\]})]/.test(line)) skipping = false; continue; }
    if (/^export\s/.test(line)) { const open = (line.match(/[[({]/g) || []).length - (line.match(/[\])}]/g) || []).length; skipping = open > 0; continue; }
    out.push(line);
  }
  return out.join('\n');
}

/** Convert an MDX body. Code fences and inline code are protected. */
export function convertBody(body, ctx) {
  const masked = []; // fenced code, inline code and comments are never scanned
  const mask = (s) => `\u0000${masked.push(s) - 1}\u0000`;
  const lines = body.split('\n');
  const kept = []; let block = null, fence = null;
  for (const line of lines) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (!fence && f) { fence = f[1]; block = [line]; continue; }
    if (fence) {
      block.push(line);
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && !/\S/.test(line.slice(line.indexOf(f[1]) + f[1].length))) { kept.push(mask(block.join('\n'))); fence = null; }
      continue;
    }
    kept.push(line);
  }
  if (fence) kept.push(mask(block.join('\n')));
  // `{`template literal`}` attribute values are left alone so the tag parser can read them
  let t = kept.join('\n').replace(/\{\s*`(?:[^`\\]|\\.)*`\s*\}|`[^`\n]+`/g, (s) => (s[0] === '{' ? s : mask(s)));

  for (const m of t.matchAll(IMPORT_RE)) { // asset imports → ident map
    if (!ASSET_EXT.test(m[2])) continue;
    const target = m[2].startsWith('/static/') ? `url:${m[2].slice(7)}` : ctx.dir ? path.resolve(ctx.dir, m[2]) : null;
    if (!target) continue;
    const clause = m[1].trim();
    const def = /^([\w$]+)/.exec(clause);
    if (def) ctx.imports.set(def[1], target);
    for (const n of (/\{([^}]*)\}/.exec(clause)?.[1] ?? '').split(',')) { const p = n.trim().split(/\s+as\s+/); if (p[0]) ctx.imports.set(p[1] ?? p[0], target); }
  }
  t = t.replace(IMPORT_RE, () => { ctx.count('importsRemoved'); return ''; });
  t = t.replace(/^import\s+['"][^'"]+['"]\s*;?[ \t]*\r?\n?/gm, () => { ctx.count('importsRemoved'); return ''; });
  if (ctx.handPort) t = stripExports(t);
  if (/^export\s/m.test(t)) ctx.warn('contains `export` statements (MDX exports are not supported in Hugo)');
  t = t.replace(/\{\/\*([\s\S]*?)\*\/\}/g, '<!--$1-->');
  t = t.replace(/<!--[\s\S]*?-->/g, mask);
  t = t.replace(/(?<!=\s*)\{\s*(["'])((?:(?!\1)[^\\\n]|\\.)*)\1\s*\}/g, (_, q, s) => { ctx.count('stringExpressions'); return unescapeJs(s); });
  ctx.masked = masked;
  t = fixHtmlTags(t, ctx);
  t = t.replace(/(!?\[[^\]\n]*\]\()([^)\s]+)((?:\s+"[^"\n]*")?\))/g, (s, a, p, b) => {
    const id = /^\{([\w$]+)\}$/.exec(p)?.[1];
    if (id && ctx.imports.has(id)) return a + ctx.asset(ctx.imports.get(id)) + b;
    return ctx.isRef(p) ? a + ctx.ref(p) + b : s;
  });
  t = convertSegment(t, ctx);
  const expr = t.match(/(?<![{\\])\{(?![{%<])\s*[A-Za-z_$(!.[][^\n]{0,30}/g);
  if (expr) ctx.warn(`JavaScript expression left in body: ${expr[0].trim()}`);
  while (/\u0000\d+\u0000/.test(t)) t = t.replace(/\u0000(\d+)\u0000/g, (_, n) => masked[+n]);
  return fixIndentation(spaceHtmlBlocks(t, ctx), ctx).replace(/\n{3,}/g, '\n\n');
}

/** Blank lines inside block-level HTML that wraps Markdown, so Goldmark renders the Markdown (MDX does). */
function spaceHtmlBlocks(text, ctx) {
  const lines = text.split('\n');
  const openRe = new RegExp(`^\\s*<(${BLOCK_TAGS})(\\s[^>]*)?>\\s*$`);
  let fence = null;
  const md = /\[[^\]\n]+\]\([^)\s]+\)|\*\*\S|__\S|^\s*#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|^\s*```|\{\{</m;
  for (let i = 0; i < lines.length; i++) {
    const f = /^\s*(```+|~~~+)/.exec(lines[i]);
    if (f) { fence = fence ? null : f[1]; continue; }
    if (fence) continue;
    const o = openRe.exec(lines[i]);
    if (!o) continue;
    let depth = 1, j = i + 1;
    const openTag = new RegExp(`^\\s*<${o[1]}(\\s[^>]*)?>\\s*$`), closeTag = new RegExp(`^\\s*</${o[1]}>\\s*$`);
    for (; j < lines.length; j++) { if (openTag.test(lines[j])) depth++; else if (closeTag.test(lines[j]) && --depth === 0) break; }
    if (j >= lines.length) continue;
    const inner = lines.slice(i + 1, j).join('\n');
    if (!md.test(inner)) continue;
    if (lines[j - 1].trim() !== '') { lines.splice(j, 0, ''); }
    if (lines[i + 1].trim() !== '') { lines.splice(i + 1, 0, ''); }
    ctx.count('htmlBlockSpacing');
  }
  return lines.join('\n');
}

/** MDX has no indented code blocks; Markdown does. Pull lines back so indentation stays cosmetic. */
function fixIndentation(text, ctx) {
  const lines = text.split('\n');
  const stack = [];
  let prevBlank = true, fence = null, shift = 0, pre = false;
  const width = (s) => s.replace(/\t/g, '    ').length;
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n];
    const lead = /^[ \t]*/.exec(line)[0];
    const f = /^[ \t]*(```+|~~~+)/.exec(line);
    if (fence) {
      if (shift) lines[n] = line.slice(Math.min(shift, lead.length));
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) { fence = null; shift = 0; }
      continue;
    }
    if (pre) { if (/<\/pre>/i.test(line)) pre = false; continue; }
    if (!line.trim()) { prevBlank = true; continue; }
    let ind = width(lead);
    if (prevBlank) {
      while (stack.length && stack[stack.length - 1] > ind) stack.pop();
      const base = stack.length ? stack[stack.length - 1] : 0;
      if (ind > base + 3) { lines[n] = ' '.repeat(base) + line.slice(lead.length); if (f) shift = ind - base; ind = base; ctx.count('indentFixed'); }
    }
    if (f) { fence = f[1]; prevBlank = false; continue; }
    if (/<pre[\s>]/i.test(line) && !/<\/pre>/i.test(line)) pre = true;
    const li = /^([ \t]*)([-*+]|\d{1,9}[.)])( +|$)/.exec(lines[n]);
    if (li) {
      const mi = width(li[1]);
      while (stack.length && stack[stack.length - 1] > mi) stack.pop();
      stack.push(mi + li[2].length + (li[3].length > 4 || !li[3].length ? 1 : li[3].length));
    }
    prevBlank = false;
  }
  return lines.join('\n');
}

/* ---------------------------------------------------------------- front matter conversion */
const FM_RENAME = { redirect_from: 'aliases', type: 'content_type', layout: 'gatsby_layout' };
const FM_PATH_QUOTED = /(["'])(\.{1,2}\/[^"'\n]+?\.(?:png|jpe?g|gif|svg|webp|avif|ico|pdf|mp4|webm))\1/gi;
const FM_PATH_LINE = /^(\s*(?:-\s+)?["\w-]+["]?\s*:\s*|\s*-\s+)(\.{1,2}\/[^\n"'#]*?\.(?:png|jpe?g|gif|svg|webp|avif|ico|pdf|mp4|webm))[ \t]*$/gim;
const FM_PATH_FLOW = /(?<=[[,]\s*)(\.{1,2}\/[^\s,\]"']+\.(?:png|jpe?g|gif|svg|webp|avif|ico|pdf|mp4|webm))(?=\s*[,\]])/gi;

/** List the relative file paths a front matter references (for shared-image counting). */
export function fmRefs(fm) {
  const out = new Set();
  for (const re of [FM_PATH_QUOTED, FM_PATH_LINE, FM_PATH_FLOW]) for (const m of fm.matchAll(re)) out.add(m[2] ?? m[1]);
  for (const m of fm.matchAll(FM_PATH_QUOTED)) out.add(m[2]);
  return [...out].filter((p) => !/^["']/.test(p));
}

export function convertFrontMatter(fm, route, ctx) {
  const out = [];
  for (const line of fm.split('\n')) {
    let m;
    if (/^published\s*:/.test(line)) continue; // Hugo reads `published` as a publish date
    if ((m = /^(redirect_from|type|layout)(\s*:.*)$/.exec(line))) { out.push(FM_RENAME[m[1]] + m[2]); ctx.count(`fm:${m[1]}→${FM_RENAME[m[1]]}`); continue; }
    out.push(line);
  }
  let text = out.join('\n');
  const rw = (p) => (ctx.ref ? ctx.ref(p, true) : p.replace(/^\.\//, ''));
  text = text.replace(FM_PATH_QUOTED, (s, q, p) => `${q}${rw(p)}${q}`);
  text = text.replace(FM_PATH_LINE, (s, k, p) => `${k}${rw(p)}`);
  text = text.replace(FM_PATH_FLOW, (p) => rw(p));
  if (!route || /^(url|draft|build)\s*:/m.test(text)) return text; // already converted
  const add = [];
  if (fmGet(text, 'title') === undefined) {
    const t = fmGet(text, 'name') ?? fmGet(text, 'chapterTitle') ?? fmGet(text, 'courseTitle');
    if (t) add.push(`title: ${JSON.stringify(t)}`);
  }
  if (route.url) add.push(`url: ${yamlStr(route.url)}`);
  else if (route.reason === 'unpublished') add.push('draft: true');
  else add.push('build:\n  render: never\n  publishResources: false');
  for (const [k, v] of Object.entries(route.fields || {})) if (fmGet(text, k) === undefined && k !== 'screenshots') add.push(`${k}: ${yamlStr(v)}`);
  return [text, ...add].filter((s) => s !== '').join('\n');
}

export function convertFile(source, opts = {}) {
  const { file = '', collection = file.split('/')[0], rel, dir, route: givenRoute, mapComponents = COLLECTION_RULES[collection]?.components !== false } = opts;
  const stats = { components: {}, unknown: {}, counters: {}, warnings: [] };
  const ctx = {
    dir, imports: new Map(), mapComponents, handPort: !!HAND_PORTS[file],
    warn: (m) => stats.warnings.push(m),
    unknown: (n) => { stats.unknown[n] = (stats.unknown[n] || 0) + 1; },
    component: (n) => { stats.components[n] = (stats.components[n] || 0) + 1; },
    count: (k) => { stats.counters[k] = (stats.counters[k] || 0) + 1; },
    isRef: (v) => /^\.{0,2}\/?[^:?#\s]+\.\w+$/.test(v) && !/^\//.test(v) && ASSET_EXT.test(v),
    ref: opts.resolve ? (p, inFm) => opts.resolve(p, inFm, ctx) : (p, inFm) => (inFm ? p.replace(/^\.\//, '') : p),
    asset: (abs) => (abs.startsWith('url:') ? abs.slice(4)
      : opts.resolveAbs ? opts.resolveAbs(abs, ctx) : posix.relative(toPosix(dir || '.'), toPosix(abs))),
  };
  source = source.replace(/\r\n/g, '\n');
  const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  let fm = '', body = source;
  if (fmMatch) { fm = fmMatch[1].replace(/\r\n/g, '\n'); body = source.slice(fmMatch[0].length); }
  else ctx.warn('no front matter found; generated a minimal one');
  let route = givenRoute;
  if (route === undefined && collection && rel) {
    try { route = gatsbyRoute(collection, rel, fm); } catch (e) { ctx.warn(`url: ${e.message}`); route = { url: null, reason: 'error', fields: {} }; }
  }
  const newFm = convertFrontMatter(fmMatch ? fm : `title: ${JSON.stringify(path.basename(file || 'untitled', path.extname(file)))}`, route, ctx);
  body = body.replace(/\r\n/g, '\n');
  for (const [re, rep] of HAND_PORTS[file]?.replace ?? []) { if (!re.test(body)) ctx.warn(`hand-port: pattern ${re} not found`); body = body.replace(re, rep); }
  const newBody = convertBody(body, ctx).replace(/^(?:[ \t]*\n)+/, '');
  if (Object.keys(stats.unknown).length) ctx.warn(`unknown components: ${Object.keys(stats.unknown).join(', ')}`);
  return { output: `---\n${newFm}\n---\n\n${newBody.trimEnd()}\n`, stats, route };
}

/* ---------------------------------------------------------------- filesystem driver */
function* walk(dir) {
  const ents = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const e of ents) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}
const isDoc = (f) => /\.mdx?$/.test(f);
const toPosix = (p) => p.split(path.sep).join('/');
const hash8 = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);

/** Scan the source roots into { docs, assetsByDir, docsByDir }. */
function scan(srcs, { only, exclude }) {
  const docs = [], assets = [];
  for (const src of srcs) {
    const root = path.resolve(src);
    const single = path.basename(root) === 'content-learn';
    for (const file of walk(root)) {
      const r = toPosix(path.relative(root, file));
      const collection = single ? 'content-learn' : r.split('/')[0];
      if (!single && !r.includes('/')) continue; // loose files at the collections root
      if (only && !only.has(collection)) continue;
      if (exclude?.has(collection)) continue;
      const rel = single ? r : r.slice(collection.length + 1);
      const item = { abs: file, collection, rel, srcRoot: single ? root : path.join(root, collection), key: `${collection}/${rel}` };
      if (isDoc(file)) docs.push(item); else if (!SKIP_EXT.test(file)) assets.push(item);
    }
  }
  return { docs, assets };
}

/** Decide where each document goes and what its bundle covers. */
function plan(docs) {
  const byDir = new Map();
  for (const d of docs) { const k = path.dirname(d.abs); (byDir.get(k) || byDir.set(k, []).get(k)).push(d); }
  const dirsWithDocs = [...byDir.keys()];
  const hasDocsBelow = (dir) => dirsWithDocs.some((d) => d !== dir && d.startsWith(dir + path.sep));
  const hasAssets = (dir) => fs.readdirSync(dir, { withFileTypes: true }).some((e) => !e.name.startsWith('.') && (e.isDirectory() || (!isDoc(e.name) && !SKIP_EXT.test(e.name))));
  for (const d of docs) {
    const dir = path.dirname(d.abs);
    const relDir = posix.dirname(d.rel);
    const name = path.basename(d.abs).replace(/\.mdx?$/, '');
    const siblings = byDir.get(dir);
    const atRoot = dir === d.srcRoot;
    if (name === 'index' && !atRoot) {
      const branch = siblings.length > 1 || hasDocsBelow(dir);
      Object.assign(d, { kind: branch ? 'branch' : 'leaf', outRel: posix.join(relDir, branch ? '_index.md' : 'index.md'), bundleDir: dir, deep: !branch });
    } else if (!atRoot && siblings.length === 1 && !hasDocsBelow(dir) && hasAssets(dir)) {
      Object.assign(d, { kind: 'leaf', outRel: posix.join(relDir, 'index.md'), bundleDir: dir, deep: true });
    } else {
      Object.assign(d, { kind: 'page', outRel: posix.join(relDir, `${name}.md`), bundleDir: null, deep: false });
    }
  }
}

export function migrate({ src, dest, dryRun = false, only, exclude, assetsDest, sourceSha } = {}) {
  const srcs = Array.isArray(src) ? src : [src];
  assetsDest ??= path.join(dest, '..', 'assets', 'images');
  const report = { generated: new Date().toISOString(), dryRun, sourceSha: sourceSha ?? null, files: 0, pages: 0, rendered: 0, drafts: 0, headless: 0,
    derived: 0, assetsCopied: 0, assetsReferenced: 0, assetsShared: 0, assetsSkipped: 0,
    components: {}, unknown: {}, counters: {}, byCollection: {}, warnings: [], duplicates: [], urls: [] };
  const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
  const { docs, assets } = scan(srcs, { only: only && new Set(only), exclude: exclude && new Set(exclude) });
  plan(docs);
  const destOf = (d, rel) => posix.join(COLLECTION_DEST[d.collection] ?? d.collection, rel);

  // Pass 1: routes, shared front-matter images, duplicate URLs.
  const sharedCount = new Map();
  for (const d of docs) {
    d.source = fs.readFileSync(d.abs, 'utf8').replace(/\r\n/g, '\n');
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(d.source)?.[1] ?? '';
    d.fm = fm;
    try { d.route = gatsbyRoute(d.collection, d.rel, fm); } catch (e) { d.route = { url: null, reason: 'error', fields: {}, derived: [], error: e.message }; }
    for (const p of fmRefs(fm)) if (p.startsWith('../')) { const abs = path.resolve(path.dirname(d.abs), p); (sharedCount.get(abs) || sharedCount.set(abs, new Set()).get(abs)).add(d.key); }
  }
  const progs = new Map(); // gatsby-node.js latestProgramsBySlug: /programs/<programSlug> re-renders the newest program
  for (const d of docs) if (d.collection === 'programs' && d.route.url) {
    const k = fmGet(d.fm, 'programSlug') ?? 'null';
    const cur = progs.get(k);
    if (!cur || d.route.slug > cur.route.slug) progs.set(k, d);
  }
  for (const [k, d] of progs) d.route.derived.push({ url: normUrl(`programs/${k}`), kind: 'program-latest' });
  const seen = new Map();
  const claim = (url, who) => { if (seen.has(url)) report.duplicates.push({ url, files: [seen.get(url), who] }); else seen.set(url, who); };
  for (const d of docs) {
    if (d.route.url) claim(d.route.url, d.key);
    for (const x of d.route.derived) claim(x.url, `${d.key} (${x.kind})`);
  }
  report.urls = [...seen].map(([url, from]) => ({ url, from })).sort((a, b) => (a.url < b.url ? -1 : 1));

  // Pass 2: convert, copy, write.
  const writes = new Map(); // dest rel → { data | from }
  const put = (rel, v) => { writes.set(rel, v); };
  const coveredDirs = new Map(); // bundle source dir → { deep, outDir }
  for (const d of docs) if (d.bundleDir) coveredDirs.set(d.bundleDir, { deep: d.deep, outDir: posix.dirname(destOf(d, d.outRel)) });

  for (const d of docs) {
    const col = (report.byCollection[d.collection] ||= { documents: 0, written: 0, rendered: 0, drafts: 0, headless: 0, derived: 0, withWarnings: 0 });
    report.files++; col.documents++;
    const copies = new Map(); // bundle-relative name → abs source
    const bundleDir = d.bundleDir;
    const inBundle = (abs) => bundleDir && (d.deep ? abs.startsWith(bundleDir + path.sep) : path.dirname(abs) === bundleDir);
    const copyIn = (abs) => {
      let name = path.basename(abs);
      if ((copies.has(name) && copies.get(name) !== abs) || (bundleDir && fs.existsSync(path.join(bundleDir, name)) && path.join(bundleDir, name) !== abs)) name = `${hash8(toPosix(path.relative(d.srcRoot, abs)))}-${name}`;
      copies.set(name, abs);
      return name;
    };
    const resolveAbs = (abs, ctx, raw, inFm) => {
      if (!fs.existsSync(abs)) { ctx.warn(`missing file ${raw ?? toPosix(path.relative(path.dirname(d.abs), abs))}`); return raw ?? abs; }
      report.assetsReferenced++;
      if (inBundle(abs)) { const r = toPosix(path.relative(bundleDir, abs)); return inFm || !raw ? r : raw; }
      if (inFm && (sharedCount.get(abs)?.size ?? 0) >= SHARED_MIN) {
        const srcTop = path.resolve(d.srcRoot, d.collection === 'content-learn' ? '../src' : '../..');
        const rel = toPosix(path.relative(srcTop, abs)).replace(/^assets\/images\//, '');
        put(`@assets/${rel}`, { from: abs });
        ctx.count('sharedImages');
        return `/images/${rel}`;
      }
      ctx.count('copiedIntoBundle');
      return copyIn(abs);
    };
    const resolve = (raw, inFm, ctx) => resolveAbs(path.resolve(path.dirname(d.abs), decodeURI(raw)), ctx, raw, inFm);
    const handPort = HAND_PORTS[d.key];
    const { output, stats } = convertFile(d.source, { file: d.key, collection: d.collection, rel: d.rel, dir: path.dirname(d.abs), route: d.route,
      resolve, resolveAbs: (abs, ctx) => resolveAbs(abs, ctx) });
    if (d.route.error) stats.warnings.push(`url: ${d.route.error}`);
    let extra = [];
    if (handPort?.assets) extra = typeof handPort.assets === 'string' ? dataAssets(handPort.assets, d) : handPort.assets;
    for (const a of extra) { const abs = path.resolve(path.dirname(d.abs), a); if (fs.existsSync(abs)) copies.set(path.basename(abs), abs); else stats.warnings.push(`hand-port: missing asset ${a}`); }
    if (d.collection === 'integrations' && d.route.fields.screenshots) { // integrations.js reads _images/<slug> as screenshots
      const sdir = path.join(d.srcRoot, d.route.fields.screenshots);
      if (fs.existsSync(sdir)) for (const f of fs.readdirSync(sdir).sort()) if (!f.startsWith('.')) copies.set(`screenshots/${f}`, path.join(sdir, f));
    }
    let outRel = d.outRel;
    if (d.kind === 'page' && copies.size) outRel = posix.join(posix.dirname(d.outRel), posix.basename(d.outRel, '.md'), 'index.md'); // needs a bundle
    const outDir = posix.dirname(destOf(d, outRel));
    for (const [name, abs] of copies) put(posix.join(outDir, name), { from: abs });
    put(destOf(d, outRel), { data: output });
    for (const x of d.route.derived) {
      const target = posix.join(COLLECTION_DEST[d.collection] ?? d.collection, x.kind === 'executive-bio' ? 'executive-bios' : 'latest', `${x.kind === 'executive-bio' ? posix.basename(posix.dirname(d.rel)) : x.url.split('/')[2]}.md`);
      const page = `/${posix.dirname(destOf(d, outRel))}`.replace(/\/$/, '') + (outRel.endsWith('_index.md') || outRel.endsWith('/index.md') ? '' : `/${posix.basename(outRel, '.md')}`);
      const title = fmGet(d.fm, 'title') ?? fmGet(d.fm, 'name') ?? '';
      put(target, { data: `---\ntitle: ${JSON.stringify(title)}\nurl: ${yamlStr(x.url)}\nlayout: ${x.kind}\nsource_page: ${yamlStr(page)}\nbuild:\n  list: never\n---\n` });
      report.derived++; col.derived++;
    }
    for (const [k, v] of Object.entries(stats.components)) bump(report.components, k, v);
    for (const [k, v] of Object.entries(stats.unknown)) bump(report.unknown, k, v);
    for (const [k, v] of Object.entries(stats.counters)) bump(report.counters, k, v);
    if (stats.warnings.length) { col.withWarnings++; [...new Set(stats.warnings)].forEach((w) => report.warnings.push({ file: d.key, message: w })); }
    report.pages++; col.written++;
    if (d.route.url) { report.rendered++; col.rendered++; } else if (d.route.reason === 'unpublished') { report.drafts++; col.drafts++; } else { report.headless++; col.headless++; }
  }
  for (const a of assets) { // files that live inside a bundle
    const dir = path.dirname(a.abs);
    let cover = coveredDirs.get(dir), base = dir;
    if (!cover) for (let p = path.dirname(dir); p.startsWith(a.srcRoot) && p !== path.dirname(p); p = path.dirname(p)) { const c = coveredDirs.get(p); if (c) { if (c.deep) { cover = c; base = p; } break; } }
    if (!cover || (cover !== coveredDirs.get(dir) && !cover.deep)) { report.assetsSkipped++; continue; }
    put(posix.join(cover.outDir, toPosix(path.relative(base, a.abs))), { from: a.abs });
  }
  for (const col of Object.keys(report.byCollection)) { // a section page Gatsby never built must not appear at /<collection>/
    const parts = (COLLECTION_DEST[col] ?? col).split('/');
    for (let n = 1; n <= parts.length; n++) {
      const rel = posix.join(...parts.slice(0, n), '_index.md');
      if (writes.has(rel) || fs.existsSync(path.join(dest, rel))) continue;
      put(rel, { data: `---\ntitle: ${JSON.stringify(parts[n - 1])}\n# No Gatsby page at this path: the section exists for its children only.\nbuild:\n  render: never\n  list: always\n---\n` });
    }
  }
  report.withWarnings = Object.values(report.byCollection).reduce((n, c) => n + c.withWarnings, 0);
  report.warningsOutsideSistent = Object.entries(report.byCollection).filter(([k]) => k !== 'sistent').reduce((n, [, c]) => n + c.withWarnings, 0);
  for (const [rel, v] of writes) {
    if (v.from) { if (rel.startsWith('@assets/')) report.assetsShared++; else report.assetsCopied++; }
  }
  if (report.duplicates.length) return report; // never write a site with colliding URLs
  if (!dryRun) {
    for (const [rel, v] of [...writes].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const target = rel.startsWith('@assets/') ? path.join(assetsDest, rel.slice(8)) : path.join(dest, rel);
      const data = v.data !== undefined ? Buffer.from(v.data) : fs.readFileSync(v.from);
      if (fs.existsSync(target) && fs.readFileSync(target).equals(data)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data);
    }
  }
  return report;
}

/** Image paths listed in a hand-ported data file (field `image` / `icon`, bundle-relative names). */
function dataAssets(spec, d) {
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data', spec.slice('from-data:'.length));
  if (!fs.existsSync(file)) return [];
  const src = fs.readFileSync(file, 'utf8');
  return [...src.matchAll(/^\s*#\s*source:\s*(.+?)\s*$/gm)].map((m) => path.relative(path.dirname(d.abs), path.resolve(path.dirname(d.abs), m[1])));
}

/* ---------------------------------------------------------------- reports */
/** Update only `collections` and `source_sha` in data/migration.json; other keys belong to other tools and keep their text. */
export function updateProgress(file, report) {
  let text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '{\n  "collections": []\n}\n';
  const cur = JSON.parse(text);
  const cols = cur.collections || [];
  for (const [name, c] of Object.entries(report.byCollection)) {
    const e = cols.find((x) => x.name === name);
    if (e) { e.converted = c.written; e.estimate = c.documents; }
    else cols.push({ name, estimate: c.documents, converted: c.written, owner: '' });
  }
  const row = (o) => `{${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')}}`;
  const arr = `"collections": [\n${cols.map((o) => `    ${row(o)}`).join(',\n')}\n  ]`;
  const start = text.indexOf('"collections"');
  if (start === -1) text = text.replace(/\{\s*/, `{\n  ${arr},\n  `);
  else {
    let i = text.indexOf('[', start), depth = 0, q = false;
    for (; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '\\') i++; else if (ch === '"') q = false; continue; }
      if (ch === '"') q = true; else if (ch === '[') depth++; else if (ch === ']' && --depth === 0) break;
    }
    text = text.slice(0, start) + arr + text.slice(i + 1);
  }
  if (report.sourceSha) {
    if (/"source_sha"\s*:/.test(text)) text = text.replace(/("source_sha"\s*:\s*)"[^"]*"/, `$1${JSON.stringify(report.sourceSha)}`);
    else text = text.replace('"collections"', `"source_sha": ${JSON.stringify(report.sourceSha)},\n  "collections"`);
  }
  JSON.parse(text); // never write a broken file
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
}

export function renderReportMd(r) {
  const L = [];
  const cols = Object.entries(r.byCollection).sort(([a], [b]) => (a < b ? -1 : 1));
  L.push('# Converter report', '');
  L.push('Generated by `scripts/migrate-mdx.mjs --report-md` from a dry run over `src/collections` and `content-learn`.',
    'Regenerate it with the same command; do not edit by hand.', '');
  if (r.sourceSha) L.push(`Source commit: \`${r.sourceSha}\``, '');
  L.push('## Summary', '', '| | Count |', '|---|---:|');
  L.push(`| Documents in | ${r.files} |`, `| Pages out | ${r.pages} |`, `| Rendered (have \`url:\`) | ${r.rendered} |`,
    `| Drafts (\`published: false\`) | ${r.drafts} |`, `| Headless (Gatsby builds no page) | ${r.headless} |`,
    `| Extra pages (\`/bio\`, \`/programs/<slug>\`) | ${r.derived} |`, `| Duplicate URLs | ${r.duplicates.length} |`,
    `| Files with warnings | ${r.withWarnings} |`, `| Files with warnings outside Sistent | ${r.warningsOutsideSistent} |`,
    `| Assets copied into bundles | ${r.assetsCopied} |`, `| Shared images (assets/images) | ${r.assetsShared} |`, '');
  L.push('## Per collection', '', '| Collection | In | Out | Rendered | Drafts | Headless | Extra | With warnings |', '|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const [k, c] of cols) L.push(`| ${k} | ${c.documents} | ${c.written} | ${c.rendered} | ${c.drafts} | ${c.headless} | ${c.derived} | ${c.withWarnings} |`);
  L.push('');
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  L.push('## Conversions', '', '| Component | Count |', '|---|---:|');
  for (const [k, v] of top(r.components)) L.push(`| ${k} | ${v} |`);
  L.push('');
  if (r.duplicates.length) { L.push('## Duplicate URLs', ''); for (const x of r.duplicates) L.push(`- \`${x.url}\`: ${x.files.join(', ')}`); L.push(''); }
  const byOwner = new Map();
  for (const w of r.warnings) {
    const col = w.file.split('/')[0];
    if (col === 'sistent') continue;
    const comp = /unknown components: (.*)/.exec(w.message)?.[1].split(', ').find((n) => COMPONENT_OWNERS[n]);
    const owner = (comp && COMPONENT_OWNERS[comp]) || OWNERS[col] || 'unassigned';
    const files = byOwner.get(owner) || byOwner.set(owner, new Map()).get(owner);
    (files.get(w.file) || files.set(w.file, []).get(w.file)).push(w.message);
  }
  L.push('## Remaining warnings outside Sistent', '');
  if (!byOwner.size) L.push('None.', '');
  for (const [owner, files] of [...byOwner].sort(([a], [b]) => (a < b ? -1 : 1))) {
    L.push(`### ${owner}`, '');
    for (const [f, ms] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) L.push(`- \`${f}\`: ${[...new Set(ms)].map((m) => m.replace(/\|/g, '\\|')).join('; ')}`);
    L.push('');
  }
  L.push('## Conversion rules', '',
    '| Source | Hugo output |', '|---|---|',
    '| URL (`onCreateNode` + `createPages`) | explicit `url:` with a trailing slash; `permalink:` wins; integrations get the `/cloud-native-management/meshery` prefix |',
    '| `published` not `true` (blog, resources, news, events, books, programs, careers, members, integrations) | `draft: true` |',
    '| collection with no Gatsby page (use-cases, service-mesh-workshops, projects) | `build: { render: never, publishResources: false }` |',
    '| `executive_bio: true` member / newest program per `programSlug` | extra page in `members/executive-bios/` / `programs/latest/` (`layout: executive-bio` / `program-latest`) |',
    '| `index.mdx` with sibling or nested pages | `_index.md` (branch bundle); otherwise `index.md` |',
    '| lone document in a folder / document that needs images | `index.md` of that folder / `<name>/index.md` |',
    '| `type:`, `layout:`, `redirect_from:`, `published:` | `content_type:`, `gatsby_layout:`, `aliases:`, removed |',
    '| image path outside the bundle (front matter, `import`, Markdown) | copied into the bundle; a front-matter file used by ' + SHARED_MIN + '+ documents goes once to `assets/images/` as `/images/…` |',
    '| `<Link to>` | Markdown link; `<a href>` inside raw HTML or with non-text children |',
    '| `BlogWrapper` … `ProjectWrapper`, `ChapterStyle`, `Row`/`Col`/`Container` | unwrapped (children kept) |',
    '| `CodeBlock` / `Code` | fenced code block (`language`, default `jsx`) |',
    '| `Blockquote` / `BlockquoteAlt` / `InlineQuotes` | `{{< blockquote … />}}` with `variant="alt"` / `"inline"` |',
    '| `Callout`, `MeetTheMaintainer` | paired `callout` / `meet-the-maintainer` |',
    '| `Button`, `CTA_FullWidth`, `PlaygroundCTA`, `DockerExtensionCTA`, `MesheryDesignEmbed` | `button`, `cta-fullwidth`, `playground-cta`, `docker-extension-cta`, `meshery-embed` |',
    '| `className`, `style={{…}}`, `{"literal"}`, `{importedImage}` | `class`, CSS text, the literal, the bundle file |',
    '| Sistent | no component mapping (live MUI demos, P4-08) |', '',
    'Hand-ported `export` files (data in `data/handbook/`, shortcodes in `layouts/shortcodes/`): `handbook/about` → `newcomers-journey`, ' +
    '`handbook/faq` → `handbook-faq`, `handbook/mentorship-programs` → `mentorship-programs`, `handbook/repository-overview` → ' +
    '`repository-overview category="frontend|backend"`, `handbook/recognition` → `recognition-badges`, `programs/lfx-2021|2022|2026` and ' +
    '`programs/sca-contributhon` → `themed-image light=… dark=…`.', '');
  const sis = r.byCollection.sistent;
  if (sis) L.push('## Sistent', '', `${sis.withWarnings} of ${sis.documents} Sistent documents have warnings. They are live MUI demos, so the converter does not map their components; P4-08 owns them.`, '');
  L.push('## Unknown components (all collections)', '', top(r.unknown).map(([k, v]) => `${k}×${v}`).join(', ') || 'None.', '');
  return L.join('\n');
}

/* ---------------------------------------------------------------- CLI */
function main() {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1]; };
  const all = (f) => args.flatMap((a, i) => (a === f ? [args[i + 1]] : []));
  const list = (f) => get(f)?.split(',').map((s) => s.trim()).filter(Boolean);
  const defaultSrc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/collections');
  const src = all('--src').length ? all('--src') : (fs.existsSync(defaultSrc) ? [defaultSrc] : []);
  if (args.includes('--help') || !src.length) {
    console.log(`Usage: migrate-mdx.mjs [--src <dir>]... [--dest content] [--dry-run] [--only a,b] [--exclude a,b]
       [--report report.json] [--report-md docs/CONVERTER_REPORT.md] [--progress data/migration.json]
       [--source-sha <sha>] [--assets-dest assets/images] [--strict]
  --src may be repeated (src/collections and content-learn). Duplicate URLs always exit 1.`);
    process.exit(args.includes('--help') ? 0 : 1);
  }
  const dryRun = args.includes('--dry-run');
  let sourceSha = get('--source-sha');
  if (!sourceSha) try { sourceSha = execFileSync('git', ['-C', src[0], 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* not a git checkout */ }
  const report = migrate({ src, dest: get('--dest') || 'content', dryRun, only: list('--only'), exclude: list('--exclude'), assetsDest: get('--assets-dest'), sourceSha });
  if (get('--report')) fs.writeFileSync(get('--report'), JSON.stringify(report, null, 2));
  if (get('--report-md')) fs.writeFileSync(get('--report-md'), renderReportMd(report));
  if (get('--progress') && !dryRun && !report.duplicates.length) updateProgress(get('--progress'), report);
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', ') || '—';
  console.log(`${dryRun ? '[dry-run] ' : ''}${report.pages}/${report.files} documents → ${report.rendered} pages with url:, ${report.drafts} drafts, ${report.headless} headless, ${report.derived} extra pages`);
  console.log(`${report.assetsCopied} assets into bundles, ${report.assetsShared} shared images, ${report.withWarnings} files with warnings (${report.warningsOutsideSistent} outside sistent)`);
  console.log(`components: ${top(report.components)}`);
  console.log(`unknown:    ${top(report.unknown)}`);
  if (report.duplicates.length) {
    console.error(`\n${report.duplicates.length} duplicate URL(s) — Gatsby would panic (createPagePathGuard). Nothing written.`);
    report.duplicates.forEach((x) => console.error(`  ${x.url}: ${x.files.join(' and ')}`));
    process.exit(1);
  }
  if (args.includes('--strict') && report.withWarnings) process.exit(1);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
