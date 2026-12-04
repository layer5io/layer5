#!/usr/bin/env node
/**
 * verify-urls.mjs — every URL the live Gatsby site serves must still work on the Hugo build.
 *
 * Inventory mode (P1-02, the CI gate):
 *   node scripts/url-inventory.mjs                       # → .bench/url-inventory.json
 *   hugo --minify -d public && node scripts/verify-urls.mjs --inventory .bench/url-inventory.json --public public \
 *        [--allow scripts/verify-urls.allow.txt] [--report .bench/verify-urls.json] [--ignore <regex>]
 * A URL passes when public/<path>/index.html exists: a page, or a Hugo alias stub (meta http-equiv="refresh").
 * Prints `MISSING: N` per collection. Exits 1 only for missing URLs not covered by the allow-list, which only shrinks.
 *
 * Sitemap mode (legacy): --old <gatsby sitemap.xml> --new <hugo sitemap.xml> [--public public] [--redirects _redirects]
 * Alias stubs in --public count as redirected. `_redirects` is only read if given (GitHub Pages ignores it; DECISIONS.md).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const norm = (u) => {
  let p = u.trim();
  try { p = new URL(p, 'https://x.invalid').pathname; } catch { /* already a path */ }
  try { p = decodeURI(p); } catch { /* keep encoded */ }
  return p.endsWith('/') || /\.[a-z][a-z0-9]{1,11}$/i.test(p) ? p : p + '/'; // file URLs (.xml, .webmanifest) keep no slash
};
export const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => norm(m[1]));
export const redirectSources = (txt) =>
  txt.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => norm(l.split(/\s+/)[0]));

/** True for an HTML redirect stub (Hugo alias or gatsby-plugin-meta-redirect output). */
export const isAliasStub = (html) => /<meta\b[^>]*http-equiv\s*=\s*["']?refresh/i.test(html);

/** 'page' | 'alias' | null for a normalized URL path in a built site dir. */
export function lookup(publicDir, url) {
  const rel = url.endsWith('/') ? path.join(url, 'index.html') : url;
  const f = path.join(publicDir, ...rel.split('/').filter(Boolean));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return null;
  if (!f.endsWith('.html')) return 'page';
  const head = fs.readFileSync(f, 'utf8').slice(0, 2048);
  return isAliasStub(head) ? 'alias' : 'page';
}

// Longest prefix wins. URLs known only from redirect sources go to `redirects`; the rest to `pages`.
export const COLLECTIONS = [
  ['integrations', '/cloud-native-management/meshery/integrations/'],
  ['members', '/community/members/'], ['events', '/community/events/'], ['handbook', '/community/handbook/'],
  ['sistent', '/projects/sistent/'], ['learning-paths', '/learn/learning-paths/'], ['kanvas-labs', '/learn/kanvas-labs/'],
  ['workshops', '/learn/workshops/'], ['books', '/learn/service-mesh-books/'],
  ['blog-tags', '/blog/tag/'], ['blog-categories', '/blog/category/'], ['blog', '/blog/'],
  ['news', '/company/news/'], ['resources', '/resources/'], ['programs', '/programs/'], ['careers', '/careers/'],
];
export function collectionOf(url, sources = []) {
  let best = null;
  for (const [name, p] of COLLECTIONS) if (url.startsWith(p) && (!best || p.length > best[1].length)) best = [name, p];
  if (best) return best[0];
  return sources.length && sources.every((s) => s === 'redirects.yaml' || s === 'redirect_from') ? 'redirects' : 'pages';
}

/** Allow-list: one URL path per line, or a prefix ending in `*`. `#` starts a comment. */
export function parseAllow(txt) {
  const entries = txt.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
  if (entries.includes('*') || entries.includes('/*')) throw new Error('allow-list: a catch-all entry would disable the gate');
  return entries.map((e) => (e.endsWith('*') ? { raw: e, prefix: e.slice(0, -1) } : { raw: e, exact: norm(e) }));
}
export const allowedBy = (allow, url) => allow.find((a) => (a.exact ? a.exact === url : url.startsWith(a.prefix)));

export function verifyInventory({ urls, has, allow = [], ignore = null }) {
  const groups = {}, missing = [], allowed = [], used = new Set();
  for (const { url, sources = [] } of urls) {
    if (ignore && ignore.test(url)) continue;
    const c = collectionOf(url, sources);
    const g = (groups[c] ||= { total: 0, page: 0, alias: 0, missing: 0, allowed: 0 });
    g.total++;
    const hit = has(url);
    if (hit) { g[hit]++; continue; }
    const a = allowedBy(allow, url);
    if (a) { g.allowed++; used.add(a.raw); allowed.push(url); } else { g.missing++; missing.push(url); }
  }
  // Entries that no longer cover a missing URL should be deleted so the gate tightens.
  const stale = allow.filter((a) => !used.has(a.raw)).map((a) => a.raw);
  return { groups, missing: missing.sort(), allowed: allowed.sort(), stale };
}

export function compare({ oldXml, newXml, redirectsTxt = '', ignore = null, has = () => null }) {
  const oldU = new Set(locs(oldXml)), newU = new Set(locs(newXml)), redirected = new Set(redirectSources(redirectsTxt));
  const missing = [], redirectedOk = [];
  for (const u of oldU) {
    if (ignore && ignore.test(u)) continue;
    if (newU.has(u) || has(u) === 'page') continue;
    (redirected.has(u) || has(u) === 'alias' ? redirectedOk : missing).push(u);
  }
  const added = [...newU].filter((u) => !oldU.has(u));
  return { oldCount: oldU.size, newCount: newU.size, missing: missing.sort(), redirected: redirectedOk.sort(), added: added.sort() };
}

function summaryTable(groups) {
  const rows = Object.entries(groups).sort((a, b) => b[1].total - a[1].total);
  return ['| collection | URLs | page | alias | allow-listed | MISSING |', '|---|---:|---:|---:|---:|---:|',
    ...rows.map(([c, g]) => `| ${c} | ${g.total} | ${g.page} | ${g.alias} | ${g.allowed} | ${g.missing} |`)].join('\n');
}

function runInventory(get) {
  const inv = JSON.parse(fs.readFileSync(get('--inventory'), 'utf8'));
  const publicDir = get('--public') || 'public';
  if (!fs.existsSync(publicDir)) { console.error(`No built site at ${publicDir}; run hugo first.`); process.exit(2); }
  const allowPath = get('--allow') || 'scripts/verify-urls.allow.txt';
  const allow = fs.existsSync(allowPath) ? parseAllow(fs.readFileSync(allowPath, 'utf8')) : [];
  const r = verifyInventory({ urls: inv.urls, has: (u) => lookup(publicDir, u), allow, ignore: get('--ignore') ? new RegExp(get('--ignore')) : null });
  console.log(`Inventory: ${inv.urls.length} URLs  Built site: ${publicDir}  Allow-list: ${allowPath} (${allow.length} entries)\n`);
  for (const [c, g] of Object.entries(r.groups).sort((a, b) => b[1].total - a[1].total)) {
    console.log(`${c.padEnd(16)} ${String(g.total).padStart(5)} URLs  ok ${String(g.page + g.alias).padStart(5)} (alias ${g.alias})  allow-listed ${String(g.allowed).padStart(5)}  MISSING: ${g.missing}`);
  }
  const ok = Object.values(r.groups).reduce((n, g) => n + g.page + g.alias, 0);
  console.log(`\nTOTAL ok ${ok}  allow-listed ${r.allowed.length}  MISSING: ${r.missing.length}`);
  if (r.stale.length) console.log(`\nStale allow-list entries (nothing missing under them any more; delete them):\n  ${r.stale.join('\n  ')}`);
  if (get('--report')) fs.writeFileSync(get('--report'), JSON.stringify(r, null, 1) + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### URL parity (verify-urls)\n${summaryTable(r.groups)}\n\nOK ${ok} · allow-listed ${r.allowed.length} · **MISSING: ${r.missing.length}**${r.stale.length ? ` · stale allow-list entries: ${r.stale.length}` : ''}\n\n`);
  }
  if (r.missing.length) {
    console.log('\nMissing and not allow-listed (would 404 after cutover):');
    r.missing.slice(0, 200).forEach((u) => console.log('  ' + u));
    if (r.missing.length > 200) console.log(`  … and ${r.missing.length - 200} more`);
    process.exit(1);
  }
  console.log('\nOK: every URL is served or allow-listed.');
}

function main() {
  const a = process.argv.slice(2); const get = (f) => { const i = a.indexOf(f); return i < 0 ? undefined : a[i + 1]; };
  if (get('--inventory')) return runInventory(get);
  let oldPath = get('--old');
  const newPath = get('--new');
  if (!oldPath && fs.existsSync('.bench/gatsby-sitemap.xml')) {
    console.warn('Warning: --old not specified. Falling back to cached sitemap (.bench/gatsby-sitemap.xml).');
    oldPath = '.bench/gatsby-sitemap.xml';
  }
  if (!oldPath || !newPath) {
    console.error('Usage: verify-urls.mjs --inventory <url-inventory.json> [--public public] [--allow <file>] [--report <json>] [--ignore <regex>]\n' +
      '       verify-urls.mjs --old <gatsby sitemap.xml> --new <hugo sitemap.xml> [--public public] [--redirects <_redirects>] [--ignore <regex>]');
    process.exit(2);
  }
  console.log(`Comparing Gatsby sitemap: ${oldPath}\nAgainst Hugo sitemap:   ${newPath}`);
  const pub = get('--public');
  const r = compare({
    oldXml: fs.readFileSync(oldPath, 'utf8'), newXml: fs.readFileSync(newPath, 'utf8'),
    redirectsTxt: get('--redirects') && fs.existsSync(get('--redirects')) ? fs.readFileSync(get('--redirects'), 'utf8') : '',
    ignore: get('--ignore') ? new RegExp(get('--ignore')) : null,
    has: pub ? (u) => lookup(pub, u) : () => null,
  });
  console.log(`Gatsby URLs: ${r.oldCount}  Hugo URLs: ${r.newCount}  same-or-redirected: ${r.oldCount - r.missing.length}  MISSING: ${r.missing.length}  new in Hugo: ${r.added.length}`);
  if (r.redirected.length) console.log(`\n${r.redirected.length} URL(s) preserved via redirect stub.`);
  if (r.missing.length) { console.log('\nMissing (would 404 after cutover):'); r.missing.slice(0, 200).forEach((u) => console.log('  ' + u)); if (r.missing.length > 200) console.log(`  … and ${r.missing.length - 200} more`); process.exit(1); }
  console.log('\nOK: no URL lost.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
