#!/usr/bin/env node
/**
 * url-inventory.mjs — P1-02: every URL that must keep working after cutover, with where we learned about it.
 *
 *   node scripts/url-inventory.mjs [--sitemap https://layer5.io/sitemap-index.xml | <file.xml>] [--offline]
 *        [--redirects ../src/utils/redirects.yaml] [--collections ../src/collections,../content-learn]
 *        [--gatsby-public <dir>] [--out .bench/url-inventory.json]
 *
 * Sources (an entry lists every source that mentions it):
 *   sitemap        live sitemap-index.xml and its child sitemaps (cached in .bench/gatsby-sitemap.xml; --offline reuses it)
 *   redirects.yaml every `fromPath` in src/utils/redirects.yaml
 *   redirect_from  every `redirect_from` entry in collection front matter
 *   gatsby-public  every <dir>/index.html in a Gatsby public/ build (the CI `gatsby-baseline` job uploads one)
 *   live-file      LIVE_FILES below: feeds, sitemap and text files the live site serves outside the sitemap
 * gatsby-node.js also redirects `/<path>/` → `/<path>` for each collection page. Those normalize to the same key as the
 * page itself (URLs are compared as `/path/`), and the meta-redirect plugin skips them because the page's index.html
 * already exists, so they add no rows of their own.
 * Zero dependencies. Output is git-ignored (.bench/).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { norm, locs } from './verify-urls.mjs';

export const SITEMAP = 'https://layer5.io/sitemap-index.xml';
// Files the live site serves (all return 200) that no sitemap lists. Header/footer link to most of them.
export const LIVE_FILES = ['/sitemap-index.xml', '/robots.txt', '/llms.txt', '/blog/feed.xml', '/news/feed.xml',
  '/events/feed.xml', '/meshery-community-feed.xml'];

/** `fromPath`/`toPath` pairs from redirects.yaml (flat list; no YAML parser needed). */
export function parseRedirectsYaml(txt) {
  const out = [];
  let cur = null;
  for (const line of txt.split('\n')) {
    const m = line.match(/^\s*-?\s*(fromPath|toPath):\s*["']?([^"'#\s]+)["']?/);
    if (!m) continue;
    if (m[1] === 'fromPath') { cur = { from: m[2] }; out.push(cur); } else if (cur) cur.to = m[2];
  }
  return out;
}

/** `redirect_from` values from a Markdown/MDX file's front matter: block list, inline list or scalar. */
export function parseRedirectFrom(src) {
  const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return [];
  const lines = fm[1].split(/\r?\n/), out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^redirect_from:\s*(.*)$/);
    if (!m) continue;
    const v = m[1].trim();
    if (v.startsWith('[')) out.push(...v.slice(1, -1).split(',').map((s) => s.trim()));
    else if (v) out.push(v);
    else for (let j = i + 1; j < lines.length && /^\s*-\s*/.test(lines[j]); j++) out.push(lines[j].replace(/^\s*-\s*/, ''));
  }
  return out.map((s) => s.replace(/^["']|["']$/g, '').trim()).filter(Boolean);
}

/** Every URL a Gatsby public/ dir serves, from its <dir>/index.html files. Internal lite/placeholder routes are skipped. */
export function publicUrls(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/^(__|page-data$|static$|pr-preview$)/.test(e.name)) walk(p); }
      else if (e.name === 'index.html') out.push('/' + path.relative(dir, d).split(path.sep).join('/'));
    }
  };
  walk(dir);
  return out.map((u) => norm(u === '/' ? '/' : u + '/'));
}

function walkFiles(dir, re, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, re, out); else if (re.test(e.name)) out.push(p);
  }
  return out;
}

async function fetchText(u) {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`);
  return r.text();
}

/** Resolve a sitemap index (or a plain urlset) into one concatenated urlset string. */
export async function loadSitemap(src, get = fetchText) {
  const xml = /^https?:/.test(src) ? await get(src) : fs.readFileSync(src, 'utf8');
  if (!/<sitemapindex/.test(xml)) return xml;
  const kids = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  return (await Promise.all(kids.map((k) => get(k)))).join('\n');
}

export class Inventory {
  constructor() { this.map = new Map(); }
  add(url, source, extra = {}) {
    const k = norm(url);
    const e = this.map.get(k) || { url: k, sources: [] };
    if (!e.sources.includes(source)) e.sources.push(source);
    Object.assign(e, extra);
    this.map.set(k, e);
  }
  toJSON() {
    const urls = [...this.map.values()].sort((a, b) => a.url.localeCompare(b.url));
    const bySource = {};
    for (const u of urls) for (const s of u.sources) bySource[s] = (bySource[s] || 0) + 1;
    return { generated: new Date().toISOString(), total: urls.length, bySource, urls };
  }
}

async function main() {
  const a = process.argv.slice(2); const get = (f, d) => { const i = a.indexOf(f); return i < 0 ? d : a[i + 1]; };
  const out = get('--out', '.bench/url-inventory.json');
  const cache = '.bench/gatsby-sitemap.xml';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  const inv = new Inventory();

  let sm = get('--sitemap', SITEMAP);
  if (a.includes('--offline')) sm = cache;
  if (fs.existsSync(sm) || /^https?:/.test(sm)) {
    try {
      const xml = await loadSitemap(sm);
      if (sm !== cache) fs.writeFileSync(cache, xml);
      for (const u of locs(xml)) inv.add(u, 'sitemap');
    } catch (e) {
      if (!fs.existsSync(cache)) throw e;
      console.warn(`Warning: ${e.message}; using cached ${cache}`);
      for (const u of locs(fs.readFileSync(cache, 'utf8'))) inv.add(u, 'sitemap');
    }
  } else console.warn(`Warning: no sitemap at ${sm}; skipping the sitemap source`);

  const ry = get('--redirects', '../src/utils/redirects.yaml');
  if (fs.existsSync(ry)) for (const r of parseRedirectsYaml(fs.readFileSync(ry, 'utf8'))) inv.add(r.from, 'redirects.yaml', { redirect_to: norm(r.to) });

  for (const dir of get('--collections', '../src/collections,../content-learn').split(',')) {
    for (const f of walkFiles(dir, /\.mdx?$/)) {
      for (const u of parseRedirectFrom(fs.readFileSync(f, 'utf8'))) inv.add(u, 'redirect_from', { declared_in: path.relative('..', f).split(path.sep).join('/') });
    }
  }

  for (const f of LIVE_FILES) inv.add(f, 'live-file');

  const gp = get('--gatsby-public');
  if (gp) for (const u of publicUrls(gp)) inv.add(u, 'gatsby-public');

  const json = inv.toJSON();
  fs.writeFileSync(out, JSON.stringify(json, null, 1) + '\n');
  console.log(`${json.total} URLs → ${out}  ${JSON.stringify(json.bySource)}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
