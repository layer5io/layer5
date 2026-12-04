#!/usr/bin/env node
/**
 * pages-inventory.mjs — P1-08: one row per hand-written Gatsby route in ../src/pages.
 *
 *   node scripts/pages-inventory.mjs [--src ../src] [--out data/pages-inventory.yaml]
 *                                    [--inventory .bench/url-inventory.json] [--content content]
 *
 * For each route it records the source file, the src/sections and src/components modules the page imports
 * directly, interactive features and data dependencies found by following imports (relative + loadable/lazy)
 * through src/ up to MAX_DEPTH, the Phase 3 issue (URL prefix rules in RULES), and a status:
 * `started` when a Hugo content file already declares that `url:`, otherwise `todo`.
 * Shared chrome (SEO, layout) is not followed, so every page doesn't inherit its GraphQL query.
 * Zero dependencies; output is deterministic (no timestamps) so re-running only diffs on real changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const MAX_DEPTH = 6;
const EXTS = ['.js', '.jsx', '.ts', '.tsx'];
const NOT_ROUTES = { 'community/Loader.style.js': 'styled-components helper inside src/pages, not a route' };
const SKIP_FOLLOW = /^(components\/(seo|layout)|theme\/)/;

// Phase 3 page issues: the longest matching prefix wins ('/' only matches the home page itself). `collection` = the list page is shipped with that collection's issue.
export const RULES = [
  { issue: 'P3-10', title: 'Company and legal', prefixes: ['/company/', '/partners/', '/pricing/', '/subscribe/', '/thank-you/', '/unsubscribe/', '/unsubscribed/', '/404/'] },
  { issue: 'P3-11', title: 'Home, Meshery, Kanvas, products and solutions', prefixes: ['/', '/cloud-native-management/', '/products/', '/solutions/', '/docker-extension-meshery/', '/deploy-service-mesh/'] },
  { issue: 'P3-12', title: 'Community and careers', prefixes: ['/community/', '/careers/', '/newcomers/'] },
  { issue: 'P3-13', title: 'Learn, projects and landscape', prefixes: ['/learn/', '/projects/', '/service-mesh-landscape/', '/embed/', '/blog/', '/resources/'] },
];
export const COLLECTION_INDEXES = {
  '/blog/': 'Blog (Phase 3)', '/resources/': 'Resources (Phase 3)', '/company/news/': 'P3-03 News',
  '/community/members/': 'Members (Phase 3)', '/community/handbook/': 'Handbook (Phase 3)',
  '/careers/programs/': 'Programs and careers (Phase 3)', '/cloud-native-management/meshery/integrations/': 'Integrations (Phase 3)',
  '/learn/learning-paths/': 'P3-09 Learn', '/learn/workshops/': 'P3-09 Learn', '/learn/kanvas-labs/': 'P3-09 Learn', '/learn/service-mesh-books/': 'P3-09 Learn',
  '/projects/sistent/components/': 'Sistent component docs (Phase 4)',
};

// Section owners, by URL prefix (longest wins). Empty until maintainers confirm them (docs/DECISIONS.md §2).
export const OWNERS = {};
export const ownerOf = (url) => {
  const p = Object.keys(OWNERS).filter((k) => (k === '/' ? url === '/' : url.startsWith(k))).sort((x, y) => y.length - x.length)[0];
  return p ? OWNERS[p] : '';
};

export const FEATURES = [
  ['forms', /from\s+["'](formik|react-hook-form)["']|<form[\s>]|CommonForm|hsforms|hubspot/i],
  ['carousel', /["'](react-slick|slick-carousel|swiper[^"']*|react-multi-carousel|react-responsive-carousel)["']|PopOutCardCarousel|Features-carousel/],
  ['video', /["']react-player[^"']*["']|<video[\s>]|youtube(-nocookie)?\.com\/embed/],
  ['live-fetch', /cloud\.layer5\.io\/api|(fetch|axios)[\s\S]{0,400}cloud\.layer5\.io|cloud\.layer5\.io[\s\S]{0,400}(fetch\(|axios)/],
  ['gsap', /["']gsap[^"']*["']/],
  ['cytoscape', /["'](cytoscape|react-cytoscapejs)[^"']*["']/],
  ['fullcalendar', /["']@fullcalendar\/[^"']+["']/],
  ['sistent', /["']@(sistent|layer5)\/sistent["']/],
];

export const routeOf = (rel) => {
  let r = rel.replace(/\\/g, '/').replace(/\.(jsx?|tsx?)$/, '');
  r = r === 'index' ? '' : r.replace(/\/index$/, '');
  return r ? `/${r}/` : '/';
};
export const issueOf = (url) => {
  let best = null, len = -1;
  for (const r of RULES) for (const p of r.prefixes) {
    const hit = p === '/' ? url === '/' : url.startsWith(p);
    if (hit && p.length > len) { best = r; len = p.length; }
  }
  return best || { issue: '', title: 'unassigned' };
};
export const specifiers = (src) =>
  [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g)].map((m) => m[1]);

function resolveRel(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  for (const c of [base, ...EXTS.map((e) => base + e), ...EXTS.map((e) => path.join(base, 'index' + e))]) {
    if (EXTS.includes(path.extname(c)) && fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

/** Follow imports from one page file; return its direct sections/components and the features/data found. */
export function analyze(file, srcRoot) {
  const key = (f) => path.relative(srcRoot, f).replace(/\\/g, '/').replace(/(\/index)?\.(jsx?|tsx?)$/, '');
  const direct = new Set(), features = new Set(), data = new Set(), seen = new Set();
  const queue = [[file, 0]];
  while (queue.length) {
    const [f, depth] = queue.shift();
    if (seen.has(f)) continue;
    seen.add(f);
    const text = fs.readFileSync(f, 'utf8');
    for (const [name, re] of FEATURES) if (re.test(text)) features.add(name);
    if (/useStaticQuery|\bgraphql\s*`/.test(text)) data.add('graphql');
    for (const spec of specifiers(text)) {
      if (!spec.startsWith('.')) continue;
      const to = resolveRel(f, spec);
      if (!to) continue;
      const k = key(to);
      if (k.startsWith('collections/')) data.add(k.replace(/\.(jsx?|json)$/, ''));
      if (SKIP_FOLLOW.test(k) || !to.startsWith(srcRoot)) continue;
      if (depth === 0 && /^(sections|components)\//.test(k)) direct.add(k);
      if (depth < MAX_DEPTH) queue.push([to, depth + 1]);
    }
  }
  const sorted = (s) => [...s].sort();
  return {
    sections: sorted([...direct].filter((k) => k.startsWith('sections/'))),
    components: sorted([...direct].filter((k) => k.startsWith('components/'))),
    features: sorted(features), data: sorted(data),
  };
}

function hugoUrls(contentDir) {
  const urls = new Set();
  if (!fs.existsSync(contentDir)) return urls;
  for (const f of walk(contentDir)) {
    if (!/\.(md|html)$/.test(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/^---[\s\S]*?^url:\s*["']?([^"'\n]+)["']?\s*$[\s\S]*?^---/m);
    if (m) urls.add(m[1].trim().replace(/\/?$/, '/'));
  }
  return urls;
}

const q = (s) => (/^[\w./@-]+$/.test(s) && !/^(true|false|null|yes|no|~|\d)/i.test(s) ? s : JSON.stringify(s));
const list = (a) => `[${a.map(q).join(', ')}]`;

export function toYaml({ rows, skipped, sourceSha }) {
  const out = [
    '# Generated by scripts/pages-inventory.mjs (P1-08). Do not edit by hand: re-run `make pages-inventory`.',
    '# Owners: set OWNERS in the script once maintainers confirm them (docs/DECISIONS.md), then re-run.',
    `source: ../src/pages`,
    `source_sha: ${q(sourceSha || '')}`,
    `total: ${rows.length}`,
    'rules:',
    ...RULES.map((r) => `  - { issue: ${r.issue}, title: ${q(r.title)}, prefixes: ${list(r.prefixes)} }`),
    'issues:',
  ];
  for (const r of RULES) {
    const pages = rows.filter((x) => x.issue === r.issue);
    out.push(`  - id: ${r.issue}`, `    title: ${q(r.title)}`, `    count: ${pages.length}`, '    pages:');
    for (const p of pages) {
      out.push(
        `      - url: ${q(p.url)}`,
        `        source: ${q(p.source)}`,
        `        sections: ${list(p.sections)}`,
        `        components: ${list(p.components)}`,
        `        features: ${list(p.features)}`,
        `        data: ${list(p.data)}`,
        `        collection_issue: ${q(p.collection_issue)}`,
        `        in_sitemap: ${p.in_sitemap === null ? 'null' : p.in_sitemap}`,
        `        owner: ${q(p.owner)}`,
        `        status: ${p.status}`,
      );
    }
  }
  out.push('skipped:', ...skipped.map((s) => `  - { source: ${q(s.source)}, reason: ${q(s.reason)} }`));
  return out.join('\n') + '\n';
}

export function buildInventory({ srcRoot, contentDir, inventoryPath }) {
  const pagesDir = path.join(srcRoot, 'pages');
  let live = null;
  if (inventoryPath && fs.existsSync(inventoryPath)) {
    live = new Set(JSON.parse(fs.readFileSync(inventoryPath, 'utf8')).urls.filter((u) => u.sources.includes('sitemap')).map((u) => u.url));
  }
  const started = hugoUrls(contentDir);
  const rows = [], skipped = [];
  for (const f of walk(pagesDir).sort()) {
    const rel = path.relative(pagesDir, f).replace(/\\/g, '/');
    if (!EXTS.includes(path.extname(f))) continue;
    if (NOT_ROUTES[rel]) { skipped.push({ source: `src/pages/${rel}`, reason: NOT_ROUTES[rel] }); continue; }
    const url = routeOf(rel);
    rows.push({
      url, source: `src/pages/${rel}`, ...analyze(f, srcRoot), issue: issueOf(url).issue,
      collection_issue: COLLECTION_INDEXES[url] || '', owner: ownerOf(url),
      in_sitemap: live ? live.has(url) : null,
      status: started.has(url) ? 'started' : 'todo',
    });
  }
  const dup = rows.map((r) => r.url).filter((u, i, a) => a.indexOf(u) !== i);
  if (dup.length) throw new Error(`duplicate routes: ${dup.join(', ')}`);
  const unassigned = rows.filter((r) => !r.issue).map((r) => r.url);
  if (unassigned.length) throw new Error(`no Phase 3 issue rule matches: ${unassigned.join(', ')}`);
  return { rows, skipped };
}

function main() {
  const a = process.argv.slice(2); const get = (f, d) => { const i = a.indexOf(f); return i < 0 ? d : a[i + 1]; };
  const srcRoot = path.resolve(get('--src', '../src'));
  const out = get('--out', 'data/pages-inventory.yaml');
  const { rows, skipped } = buildInventory({
    srcRoot, contentDir: get('--content', 'content'), inventoryPath: get('--inventory', '.bench/url-inventory.json'),
  });
  let sourceSha = '';
  try { sourceSha = execSync(`git log -1 --format=%h -- "${path.join(srcRoot, 'pages')}"`, { encoding: 'utf8' }).trim(); } catch { /* not a git checkout */ }
  fs.writeFileSync(out, toYaml({ rows, skipped, sourceSha }));
  const by = Object.fromEntries(RULES.map((r) => [r.issue, rows.filter((x) => x.issue === r.issue).length]));
  console.log(`${rows.length} routes (+${skipped.length} skipped) → ${out}  ${JSON.stringify(by)}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
