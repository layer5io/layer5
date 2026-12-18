#!/usr/bin/env node
/**
 * cutover-parity.mjs — Full Gatsby -> Hugo URL, internal <a href>, and external link parity checker.
 *
 * Extends verify-urls.mjs and check-links.mjs.
 *
 * Usage:
 *   node scripts/cutover-parity.mjs --gatsby-git <gh-pages-repo> --hugo-public <hugo/public> \
 *     [--json <report.json>] [--md <summary.md>] [--check-external] [--max-external <n>]
 *   node scripts/cutover-parity.mjs --gatsby-public <gatsby/public> --hugo-public <hugo/public> ...
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { norm, locs, served, compare, perCollection, isAliasStub, FILE_EXT } from './verify-urls.mjs';

const INTERNAL_HOST = /^https?:\/\/(?:www\.)?layer5\.io(\/[^#\s]*)?$/i;
const SKIP_GATSBY_PREFIX = /^(?:pr-preview|hugo-preview|dev-404-page|page-data|static|webpack\.stats\.json)\//;

/**
 * Extract raw <a href="..."> values from an HTML document.
 */
export function extractAnchorHrefs(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const raw = (m[1] ?? m[2] ?? m[3] ?? '').replace(/&amp;/g, '&').trim();
    if (raw) out.push(raw);
  }
  return out;
}

/**
 * Classify a raw <a href> value.
 * Returns { kind: 'internal' | 'external' | 'skip', raw, pathname?, query?, hasTrailingSlash?, hasUppercase? }.
 */
export function classifyHref(raw) {
  if (!raw || /^(?:#|javascript:|data:|mailto:|tel:|sms:)/i.test(raw)) {
    return { kind: 'skip', raw };
  }
  if (raw.startsWith('//')) {
    return { kind: 'external', raw: 'https:' + raw };
  }
  const hostMatch = INTERNAL_HOST.exec(raw);
  let rel = null;
  if (hostMatch) {
    rel = hostMatch[1] || '/';
  } else if (raw.startsWith('/')) {
    rel = raw;
  } else if (/^https?:\/\//i.test(raw)) {
    return { kind: 'external', raw: raw.split('#')[0] };
  } else {
    return { kind: 'skip', raw };
  }

  const noHash = rel.split('#')[0];
  const qIdx = noHash.indexOf('?');
  const rawPath = qIdx >= 0 ? noHash.slice(0, qIdx) : noHash;
  const query = qIdx >= 0 ? noHash.slice(qIdx) : '';
  const pathOnly = rawPath || '/';
  const isFile = FILE_EXT.test(pathOnly);
  const hasTrailingSlash = pathOnly.endsWith('/');
  const hasUppercase = /[A-Z]/.test(pathOnly);
  return {
    kind: 'internal',
    raw,
    rawPath: pathOnly,
    normPath: norm(pathOnly),
    query,
    isFile,
    hasTrailingSlash,
    hasUppercase,
  };
}

function* walkFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walkFiles(p);
    else yield p;
  }
}

/**
 * Build a case-insensitive lookup map of all files/pages in hugo/public.
 */
export function buildHugoIndex(hugoPublic) {
  const exactFiles = new Set();
  const lowerToExact = new Map();
  for (const f of walkFiles(hugoPublic)) {
    const rel = '/' + path.relative(hugoPublic, f).split(path.sep).join('/');
    exactFiles.add(rel);
    const lower = rel.toLowerCase();
    if (!lowerToExact.has(lower)) lowerToExact.set(lower, rel);
  }
  return { exactFiles, lowerToExact };
}

/**
 * Resolve a normalized path against Hugo public dir (exact or case-insensitive fallback).
 */
export function resolveInHugo(hugoPublic, hugoIndex, normPath) {
  const candidates = normPath.endsWith('/')
    ? [normPath + 'index.html']
    : [normPath, normPath + '/index.html'];
  for (const c of candidates) {
    if (hugoIndex.exactFiles.has(c)) {
      if (c.endsWith('.html')) {
        const html = fs.readFileSync(path.join(hugoPublic, c.slice(1)), 'utf8');
        return { status: isAliasStub(html) ? 'redirect' : 'ok', caseMismatch: null };
      }
      return { status: 'ok', caseMismatch: null };
    }
  }
  for (const c of candidates) {
    const exact = hugoIndex.lowerToExact.get(c.toLowerCase());
    if (exact) return { status: 'case-mismatch', caseMismatch: exact };
  }
  return { status: 'missing', caseMismatch: null };
}

/**
 * Read Gatsby files from either a local directory or a git repo (e.g. gh-pages shallow clone).
 * Yields { relPath, readText() }.
 */
function forEachGatsbyFile({ gatsbyPublic, gatsbyGit }, visitor) {
  if (gatsbyPublic) {
    for (const f of walkFiles(gatsbyPublic)) {
      const rel = path.relative(gatsbyPublic, f).split(path.sep).join('/');
      if (SKIP_GATSBY_PREFIX.test(rel)) continue;
      if (rel.endsWith('.html') || /^sitemap.*\.xml$/.test(rel) || rel === 'robots.txt') {
        visitor({ rel, content: fs.readFileSync(f, 'utf8') });
      }
    }
    return gatsbyPublic;
  }

  // Git tree mode: list blobs once, stream contents in chunks via git cat-file --batch
  const listOut = execFileSync('git', ['-C', gatsbyGit, 'ls-tree', '-r', '-z', '--name-only', 'HEAD'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const wanted = listOut
    .split('\0')
    .filter(Boolean)
    .filter((rel) => !SKIP_GATSBY_PREFIX.test(rel))
    .filter((rel) => rel.endsWith('.html') || /^sitemap.*\.xml$/.test(rel) || rel === 'robots.txt');

  const CHUNK = 400;
  for (let i = 0; i < wanted.length; i += CHUNK) {
    const slice = wanted.slice(i, i + CHUNK);
    const batchInput = slice.map((p) => `HEAD:${p}`).join('\n') + '\n';
    const res = spawnSync('git', ['-C', gatsbyGit, 'cat-file', '--batch'], {
      input: batchInput,
      maxBuffer: 256 * 1024 * 1024,
    });
    if (res.error) throw res.error;
    if (res.status !== 0) {
      throw new Error(`git cat-file --batch failed (${res.status}): ${res.stderr?.toString()}`);
    }
    const buf = res.stdout;
    let offset = 0;
    for (const rel of slice) {
      const nl = buf.indexOf(10, offset);
      if (nl < 0) break;
      const header = buf.subarray(offset, nl).toString('utf8');
      offset = nl + 1;
      if (header.endsWith(' missing')) continue;
      const size = Number(header.split(' ').pop());
      visitor({ rel, content: buf.subarray(offset, offset + size).toString('utf8') });
      offset += size + 1; // trailing LF
    }
  }
  return `${gatsbyGit} (HEAD)`;
}

/**
 * Rate-limited external link checker (per-host cooldown + concurrency cap).
 */
export async function checkExternalLinks(urls, { concurrency = 6, perHostDelayMs = 250, timeoutMs = 8000 } = {}) {
  const unique = [...new Set(urls)].sort();
  const hostLastCall = new Map();
  const results = [];
  let idx = 0;

  async function waitHost(host) {
    const now = Date.now();
    const prev = hostLastCall.get(host) ?? 0;
    const wait = Math.max(0, prev + perHostDelayMs - now);
    hostLastCall.set(host, now + wait);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  }

  async function probe(url) {
    let host = 'unknown';
    try { host = new URL(url).host; } catch { return { url, ok: false, status: 'invalid-url' }; }
    await waitHost(host);
    for (const method of ['HEAD', 'GET']) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          method,
          redirect: 'follow',
          signal: ctrl.signal,
          headers: { 'user-agent': 'layer5-cutover-parity/1.0' },
        });
        clearTimeout(timer);
        if (method === 'HEAD' && (res.status === 405 || res.status === 403 || res.status === 501)) continue;
        return { url, ok: res.ok || (res.status >= 300 && res.status < 400), status: res.status };
      } catch (err) {
        clearTimeout(timer);
        if (method === 'HEAD') continue;
        return { url, ok: false, status: err.name === 'AbortError' ? 'timeout' : (err.cause?.code || err.message) };
      }
    }
    return { url, ok: false, status: 'failed' };
  }

  async function worker() {
    while (idx < unique.length) {
      const u = unique[idx++];
      results.push(await probe(u));
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, unique.length) }, worker));
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

export function htmlRelToUrl(rel) {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

export async function runParity(opts) {
  const { gatsbyPublic, gatsbyGit, hugoPublic, checkExternal = false, maxExternal = 0 } = opts;
  const hugoIndex = buildHugoIndex(hugoPublic);

  let gatsbySitemapXml = '';
  const gatsbyHtmlUrls = new Set();
  const gatsbyAliasUrls = new Set();
  const internalTargets = new Map(); // normPath -> { count, sources: Set, rawVariants: Set }
  const trailingSlashDiffs = new Map(); // rawPath -> { normPath, sources: Set }
  const caseDiffs = new Map(); // rawPath -> { normPath, hugoMatch, sources: Set }
  const queryLinks = new Map(); // raw -> { normPath, query, sources: Set }
  const externalUrls = new Map(); // url -> Set<source>

  const sourceLabel = forEachGatsbyFile({ gatsbyPublic, gatsbyGit }, ({ rel, content }) => {
    if (rel === 'sitemap-0.xml' || rel === 'sitemap.xml') {
      if (!gatsbySitemapXml || rel === 'sitemap-0.xml') gatsbySitemapXml = content;
      return;
    }
    if (!rel.endsWith('.html')) return;
    if (rel === '404.html' || rel === '404/index.html') return;

    const pageUrl = norm(htmlRelToUrl(rel));
    const html = content;
    if (isAliasStub(html)) gatsbyAliasUrls.add(pageUrl);
    else gatsbyHtmlUrls.add(pageUrl);

    for (const raw of extractAnchorHrefs(html)) {
      const c = classifyHref(raw);
      if (c.kind === 'external') {
        if (!externalUrls.has(c.raw)) externalUrls.set(c.raw, new Set());
        externalUrls.get(c.raw).add(pageUrl);
        continue;
      }
      if (c.kind !== 'internal') continue;

      if (!internalTargets.has(c.normPath)) {
        internalTargets.set(c.normPath, { count: 0, sources: new Set(), rawVariants: new Set() });
      }
      const entry = internalTargets.get(c.normPath);
      entry.count++;
      if (entry.sources.size < 5) entry.sources.add(pageUrl);
      entry.rawVariants.add(c.rawPath);

      if (!c.isFile && !c.hasTrailingSlash) {
        if (!trailingSlashDiffs.has(c.rawPath)) trailingSlashDiffs.set(c.rawPath, { normPath: c.normPath, sources: new Set() });
        if (trailingSlashDiffs.get(c.rawPath).sources.size < 3) trailingSlashDiffs.get(c.rawPath).sources.add(pageUrl);
      }
      if (c.hasUppercase) {
        if (!caseDiffs.has(c.rawPath)) caseDiffs.set(c.rawPath, { normPath: c.normPath, sources: new Set() });
        if (caseDiffs.get(c.rawPath).sources.size < 3) caseDiffs.get(c.rawPath).sources.add(pageUrl);
      }
      if (c.query) {
        if (!queryLinks.has(c.raw)) queryLinks.set(c.raw, { normPath: c.normPath, query: c.query, sources: new Set() });
        if (queryLinks.get(c.raw).sources.size < 3) queryLinks.get(c.raw).sources.add(pageUrl);
      }
    }
  });

  // 1. Compare Gatsby URLs (sitemap + built HTML pages) vs Hugo public + sitemap-0.xml
  const hugoSitemapPath = ['sitemap-0.xml', 'sitemap.xml'].map((f) => path.join(hugoPublic, f)).find((p) => fs.existsSync(p));
  const hugoSitemapXml = hugoSitemapPath ? fs.readFileSync(hugoSitemapPath, 'utf8') : '';
  const allGatsbyUrls = new Set([...locs(gatsbySitemapXml), ...gatsbyHtmlUrls]);

  const gatsbyUrlCheck = { total: allGatsbyUrls.size, ok200: [], redirect: [], caseMismatch: [], missing: [] };
  for (const u of [...allGatsbyUrls].sort()) {
    const r = resolveInHugo(hugoPublic, hugoIndex, u);
    if (r.status === 'ok') gatsbyUrlCheck.ok200.push(u);
    else if (r.status === 'redirect') gatsbyUrlCheck.redirect.push(u);
    else if (r.status === 'case-mismatch') gatsbyUrlCheck.caseMismatch.push({ url: u, hugoMatch: r.caseMismatch });
    else gatsbyUrlCheck.missing.push(u);
  }

  const hugoSitemapUrls = locs(hugoSitemapXml);
  const extraInHugo = hugoSitemapUrls.filter((u) => !allGatsbyUrls.has(u)).sort();

  const cmp = compare({
    oldUrls: [...allGatsbyUrls],
    newXml: hugoSitemapXml,
    pages: new Set(gatsbyUrlCheck.ok200),
    aliases: new Set(gatsbyUrlCheck.redirect),
  });
  const collections = perCollection(cmp);

  // 2. Check every internal <a href> from Gatsby HTML against Hugo
  const brokenInternal = [];
  const caseMismatchInternal = [];
  const resolvedInternal = { ok: 0, redirect: 0 };
  for (const [normPath, info] of [...internalTargets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const r = resolveInHugo(hugoPublic, hugoIndex, normPath);
    if (r.status === 'ok') resolvedInternal.ok++;
    else if (r.status === 'redirect') resolvedInternal.redirect++;
    else if (r.status === 'case-mismatch') {
      caseMismatchInternal.push({ normPath, hugoMatch: r.caseMismatch, count: info.count, sampleSources: [...info.sources] });
    } else {
      brokenInternal.push({ normPath, count: info.count, sampleSources: [...info.sources] });
    }
  }

  // 3. External links (rate-limited)
  let externalReport = { checked: 0, totalUnique: externalUrls.size, ok: 0, failed: [] };
  if (checkExternal) {
    const list = maxExternal > 0 ? [...externalUrls.keys()].slice(0, maxExternal) : [...externalUrls.keys()];
    const res = await checkExternalLinks(list);
    externalReport = {
      checked: res.length,
      totalUnique: externalUrls.size,
      ok: res.filter((x) => x.ok).length,
      failed: res.filter((x) => !x.ok).map((x) => ({ ...x, sampleSources: [...(externalUrls.get(x.url) || [])].slice(0, 3) })),
    };
  }

  return {
    generatedAt: new Date().toISOString(),
    gatsbySource: sourceLabel,
    hugoPublic,
    gatsbyCounts: {
      sitemapUrls: locs(gatsbySitemapXml).length,
      htmlPages: gatsbyHtmlUrls.size,
      htmlAliasStubs: gatsbyAliasUrls.size,
      unionTotal: allGatsbyUrls.size,
    },
    hugoCounts: {
      sitemapUrls: hugoSitemapUrls.length,
    },
    urlParity: {
      ok200: gatsbyUrlCheck.ok200.length,
      redirect: gatsbyUrlCheck.redirect.length,
      caseMismatch: gatsbyUrlCheck.caseMismatch,
      missing: gatsbyUrlCheck.missing,
      extraInHugoSitemap: extraInHugo,
      collections,
    },
    internalLinks: {
      uniqueNormalizedTargets: internalTargets.size,
      resolvedOk: resolvedInternal.ok,
      resolvedRedirect: resolvedInternal.redirect,
      caseMismatch: caseMismatchInternal,
      broken: brokenInternal,
      trailingSlashVariants: [...trailingSlashDiffs.entries()].map(([rawPath, v]) => ({ rawPath, normPath: v.normPath, sampleSources: [...v.sources] })),
      uppercaseVariants: [...caseDiffs.entries()].map(([rawPath, v]) => ({ rawPath, normPath: v.normPath, sampleSources: [...v.sources] })),
      queryStringLinks: [...queryLinks.entries()].map(([raw, v]) => ({ raw, normPath: v.normPath, query: v.query, sampleSources: [...v.sources] })),
    },
    externalLinks: externalReport,
  };
}

export function formatMarkdownSummary(r) {
  const lines = [
    `# Cutover Parity Summary`,
    ``,
    `- **Generated:** ${r.generatedAt}`,
    `- **Gatsby source:** \`${r.gatsbySource}\``,
    `- **Hugo build:** \`${r.hugoPublic}\``,
    ``,
    `## URL Parity`,
    `- Gatsby sitemap URLs: **${r.gatsbyCounts.sitemapUrls}** | Gatsby built HTML pages: **${r.gatsbyCounts.htmlPages}** (+ ${r.gatsbyCounts.htmlAliasStubs} alias stubs) | Combined unique: **${r.gatsbyCounts.unionTotal}**`,
    `- Hugo sitemap URLs: **${r.hugoCounts.sitemapUrls}**`,
    `- Resolved in Hugo (200 page): **${r.urlParity.ok200}**`,
    `- Resolved in Hugo (alias/meta-refresh): **${r.urlParity.redirect}**`,
    `- Case mismatches: **${r.urlParity.caseMismatch.length}**`,
    `- Missing in Hugo: **${r.urlParity.missing.length}**`,
    `- Extra in Hugo sitemap: **${r.urlParity.extraInHugoSitemap.length}**`,
    ``,
    `## Internal \`<a href>\` Crawl (from Gatsby HTML)`,
    `- Unique normalized internal targets: **${r.internalLinks.uniqueNormalizedTargets}**`,
    `- Resolved in Hugo (200 / alias): **${r.internalLinks.resolvedOk}** / **${r.internalLinks.resolvedRedirect}**`,
    `- Case mismatches: **${r.internalLinks.caseMismatch.length}**`,
    `- Broken in Hugo: **${r.internalLinks.broken.length}**`,
    `- Trailing-slash differences (raw href missing \`/\`): **${r.internalLinks.trailingSlashVariants.length}**`,
    `- Uppercase path variants in raw hrefs: **${r.internalLinks.uppercaseVariants.length}**`,
    `- Query-string internal hrefs: **${r.internalLinks.queryStringLinks.length}**`,
    ``,
    `## External Links`,
    `- Unique external \`<a href>\` URLs found: **${r.externalLinks.totalUnique}**`,
    `- Checked: **${r.externalLinks.checked}** | OK: **${r.externalLinks.ok}** | Failed: **${r.externalLinks.failed.length}**`,
  ];
  return lines.join('\n') + '\n';
}

async function main() {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const hugoPublic = get('--hugo-public') || 'public';
  const gatsbyPublic = get('--gatsby-public');
  const gatsbyGit = get('--gatsby-git');
  if ((!gatsbyPublic && !gatsbyGit) || !fs.existsSync(hugoPublic)) {
    console.error('Usage: cutover-parity.mjs (--gatsby-public <dir> | --gatsby-git <repo>) --hugo-public <dir> [--json <file>] [--md <file>] [--check-external] [--max-external <n>]');
    process.exit(2);
  }
  const report = await runParity({
    gatsbyPublic,
    gatsbyGit,
    hugoPublic,
    checkExternal: args.includes('--check-external'),
    maxExternal: Number(get('--max-external') || 0),
  });
  const md = formatMarkdownSummary(report);
  if (get('--json')) {
    fs.mkdirSync(path.dirname(get('--json')), { recursive: true });
    fs.writeFileSync(get('--json'), JSON.stringify(report, null, 2) + '\n');
  }
  if (get('--md')) {
    fs.mkdirSync(path.dirname(get('--md')), { recursive: true });
    fs.writeFileSync(get('--md'), md);
  }
  console.log(md);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
