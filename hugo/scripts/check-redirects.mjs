#!/usr/bin/env node
/**
 * check-redirects.mjs — redirect parity with the live Gatsby site (Phase 5).
 *
 *   node scripts/check-redirects.mjs --public public [--base /] [--expected scripts/redirects.expected]
 *   node scripts/check-redirects.mjs --snapshot-live [--yaml ../src/utils/redirects.yaml] [--collections ../src/collections ...]
 *        [--out scripts/redirects.expected]
 *
 * Redirect sources: every fromPath in src/utils/redirects.yaml and every redirect_from in the collections. The live
 * site answers each with a gatsby-plugin-meta-redirect stub (`<from>/index.html` with a meta refresh). Some live stubs
 * point at another stub (a chain); the expected target is the FINAL URL, which the Hugo stub must refresh to in one hop.
 *
 * scripts/redirects.expected holds one `<from> <final target>` line per source, taken from the live site with
 * --snapshot-live. The build check reads it and, for every source, requires:
 *   - <from>/index.html (or the file itself for a .html source) is a refresh stub with canonical + noindex,
 *   - its refresh URL (base-relative on PR previews: --base strips it) equals the expected target,
 *   - the target is a page in the build, not another stub (no chains), unless it is external.
 * Exit 1 on any failure.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { norm } from "./verify-urls.mjs";
import { redirectFrom } from "./url-inventory.mjs";
import { parseRedirectsYaml } from "./generate-redirects.mjs";

export const isExternal = (u) => /^https?:\/\//i.test(u) && !/^https?:\/\/(www\.)?layer5\.io(\/|$)/i.test(u);

/** Normalize a redirect target: external URLs unchanged, same-site URLs to a root path with a trailing slash. */
export const normTarget = (u) => (isExternal(u) ? u.replace(/\/$/, "") : norm(u));

/** The refresh URL of a meta refresh stub, or null. Handles quoted (Gatsby) and unquoted/minified (Hugo) forms. */
export function refreshTarget(html) {
  const meta = /<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/i.exec(html);
  if (!meta) return null;
  const c = /content\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(meta[0]);
  if (!c) return null;
  const m = /url\s*=\s*['"]?([^'"\s]+)/i.exec(c[2] ?? c[3] ?? c[4]);
  return m ? m[1].replace(/&amp;/g, "&") : null;
}

export const hasCanonical = (html) => /<link\b[^>]*rel\s*=\s*["']?canonical/i.test(html);
export const hasNoindex = (html) => /<meta\b[^>]*name\s*=\s*["']?robots["']?[^>]*noindex/i.test(html);

/** Every redirect source: [{ from, to?, source }]. `to` only for redirects.yaml entries. Duplicates kept. */
export function collectSources({ yamlText = "", collections = [] }) {
  const out = parseRedirectsYaml(yamlText).map((r) => ({ from: r.fromPath, to: r.toPath, source: "redirects.yaml" }));
  for (const { file, text } of collections) for (const from of redirectFrom(text)) out.push({ from, source: file });
  return out;
}

/** `<from> <to>` lines, `#` comments. Returns Map(norm(from) → normTarget(to)). */
export function parseExpected(text) {
  const m = new Map();
  for (const line of text.split("\n")) {
    const l = line.replace(/\s#.*$/, "").replace(/^#.*$/, "").trim();
    if (!l) continue;
    const [from, to] = l.split(/\s+/);
    m.set(norm(from), normTarget(to));
  }
  return m;
}

/** Strip the deploy base path (e.g. /hugo-preview/pr-1/) from a root-relative refresh URL. */
export function stripBase(u, base = "/") {
  if (isExternal(u)) return u;
  let p = u.replace(/^https?:\/\/(www\.)?layer5\.io/i, "") || "/";
  const b = base.endsWith("/") ? base : base + "/";
  if (b !== "/" && p.startsWith(b)) p = "/" + p.slice(b.length);
  return p;
}

/**
 * expected: Map(from → to); read(relPath) → html or null for a built file. Returns { checked, ok, failures: [{from, why}] }.
 */
export function checkBuild({ expected, read: readRel, base = "/" }) {
  const failures = [];
  const read = (p) => readRel(p.replace(/^\/+/, ""));
  const readUrl = (u) => (u.endsWith("/") ? read(u + "index.html") : read(u) ?? read(u + "/index.html"));
  for (const [from, to] of expected) {
    const html = readUrl(from); // a file source such as /sitemap.xml is served as /sitemap.xml/index.html
    if (html == null) {
      failures.push({ from, why: `no stub: ${from.endsWith("/") ? `${from}index.html` : `${from} or ${from}/index.html`} is missing` }); continue;
    }
    const raw = refreshTarget(html);
    if (!raw) {
      failures.push({ from, why: "not a redirect stub (no meta refresh): a page is built at this URL" }); continue;
    }
    const got = normTarget(stripBase(raw, base));
    if (got !== to) {
      failures.push({ from, why: `refreshes to ${got}, live ends at ${to}` }); continue;
    }
    if (!hasCanonical(html)) failures.push({ from, why: "stub has no canonical link" });
    if (!hasNoindex(html)) failures.push({ from, why: "stub has no robots noindex" });
    if (isExternal(to)) continue;
    const target = readUrl(to);
    if (target == null) failures.push({ from, why: `target ${to} is not built` });
    else if (refreshTarget(target)) failures.push({ from, why: `chain: target ${to} is itself a redirect to ${refreshTarget(target)}` });
  }
  return { checked: expected.size, ok: expected.size - new Set(failures.map((f) => f.from)).size, failures };
}

function* mdFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* mdFiles(p); else if (/\.mdx?$/.test(e.name)) yield p;
  }
}

/** Follow the live site's stubs from one source to its final URL. */
async function liveFinal(from, origin = "https://layer5.io") {
  let u = origin + encodeURI(from);
  for (let hop = 0; hop < 8; hop++) {
    const res = await fetch(u, { redirect: "follow", headers: { "user-agent": "layer5-hugo-redirect-parity" } });
    const to = refreshTarget(await res.text());
    if (!to) return res.ok ? new URL(res.url).pathname : null;
    const next = new URL(to, res.url);
    if (next.origin !== origin) return next.href;
    u = next.href;
  }
  return null;
}

async function snapshot(get, all) {
  const yamlPath = get("--yaml", "../src/utils/redirects.yaml");
  const dirs = all("--collections");
  const collections = [];
  for (const d of dirs.length ? dirs : ["../src/collections"]) {
    for (const f of mdFiles(d)) collections.push({ file: path.relative(process.cwd(), f), text: fs.readFileSync(f, "utf8") });
  }
  const sources = collectSources({ yamlText: fs.readFileSync(yamlPath, "utf8"), collections });
  const rows = new Map();
  for (const s of sources) {
    const from = norm(s.from);
    if (rows.has(from)) continue;
    const to = await liveFinal(from);
    rows.set(from, { to, source: s.source });
    process.stderr.write(to ? "." : "x");
  }
  process.stderr.write("\n");
  const lines = [...rows].sort(([a], [b]) => a.localeCompare(b))
    .map(([from, r]) => (r.to ? `${from} ${normTarget(r.to)}` : `# ${from} (not a redirect on live)`));
  const head = "# Redirect sources and the FINAL URL the live Gatsby site sends each to (after following stub chains).\n" +
    `# Generated by: node scripts/check-redirects.mjs --snapshot-live (${new Date().toISOString().slice(0, 10)}). Checked by\n` +
    "# scripts/check-redirects.mjs --public <dir> (build) and scripts/test/redirects-parity.test.mjs (sources).\n";
  const out = get("--out", "scripts/redirects.expected");
  fs.writeFileSync(out, head + lines.join("\n") + "\n");
  console.log(`${rows.size} redirect sources (${sources.length} declarations) → ${out}`);
}

async function main() {
  const a = process.argv.slice(2);
  const get = (f, d) => {
    const i = a.indexOf(f); return i < 0 ? d : a[i + 1];
  };
  const all = (f) => a.flatMap((x, i) => (x === f ? [a[i + 1]] : []));
  if (a.includes("--snapshot-live")) return snapshot(get, all);
  const pub = get("--public", "public");
  if (!fs.existsSync(pub)) {
    console.error(`No built site at ${pub}; run hugo first.`); process.exit(2);
  }
  const expected = parseExpected(fs.readFileSync(get("--expected", "scripts/redirects.expected"), "utf8"));
  const read = (rel) => {
    try {
      return fs.readFileSync(path.join(pub, rel), "utf8");
    } catch {
      return null;
    }
  };
  const r = checkBuild({ expected, read, base: get("--base", "/") });
  console.log(`${r.checked} redirect sources checked  matching live: ${r.ok}  FAILED: ${r.checked - r.ok}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Redirects\n${r.checked} sources · ${r.ok} match live · **FAILED: ${r.checked - r.ok}**\n\n`);
  }
  if (r.failures.length) {
    for (const f of r.failures) console.log(`  ${f.from}  ${f.why}`);
    process.exit(1);
  }
  console.log("OK: every redirect source resolves to the live target in one hop.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
