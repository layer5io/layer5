#!/usr/bin/env node
/**
 * js-budget.mjs — P4-00: JavaScript shipped per page, for the CI job summary.
 *
 *   node scripts/js-budget.mjs --public public [--urls scripts/js-budget.urls] [--max-base 5120] [--out .bench/js-budget.json]
 *     [--max-page 51200 [--page-exempt '^/projects/sistent/']]
 *
 * For each URL in the list (the 20 most-visited live pages), sums the gzip size (level 9) of every local
 * <script src> the page loads, and names its islands (<script data-island-script>). It also checks the budget a
 * page with no islands must meet: the JS every page loads (site bundle, no islands, no section scripts) is at most
 * --max-base bytes gzip. Exit 1 when it is over. With --max-page (Phase 5 budget: 50 KB), every listed page must load at
 * most that many bytes of JS gzip, except pages whose path matches --page-exempt (default: the Sistent docs, whose React
 * bundle was measured and agreed in P1-11); exit 1 when one is over. The Pagefind index size is reported when public/pagefind exists.
 * Markdown goes to stdout and, in CI, to $GITHUB_STEP_SUMMARY. Zero dependencies.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";

/* Local scripts of one HTML page: [{ src, island }] ("island" = name from data-island-script, else null). */
export function pageScripts(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const attrs = m[1];
    const src = /\bsrc=["']?([^"'\s>]+)/i.exec(attrs)?.[1];
    if (!src || /^(?:[a-z]+:)?\/\//i.test(src)) continue;
    out.push({ src, island: /\bdata-island-script=["']?([^"'\s>]+)/i.exec(attrs)?.[1] ?? null });
  }
  return out;
}

/* Path of a script src inside publicDir. src is root-relative and may carry the site's base path (PR previews). */
export function scriptFile(publicDir, src, basePath = "/") {
  let p = src.split(/[?#]/)[0];
  if (basePath !== "/" && p.startsWith(basePath)) p = `/${p.slice(basePath.length)}`;
  return path.join(publicDir, decodeURIComponent(p));
}

const gzipCache = new Map();
export function gzipSize(file) {
  if (!gzipCache.has(file)) gzipCache.set(file, fs.existsSync(file) ? zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length : null);
  return gzipCache.get(file);
}

export function measurePage(publicDir, url, basePath = "/") {
  const file = path.join(publicDir, url.replace(/^\//, ""), url.endsWith("/") ? "index.html" : "");
  if (!fs.existsSync(file)) return { url, missing: true };
  const scripts = pageScripts(fs.readFileSync(file, "utf8")).map((s) => ({ ...s, gzip: gzipSize(scriptFile(publicDir, s.src, basePath)) }));
  return {
    url,
    scripts: scripts.length,
    gzip: scripts.reduce((n, s) => n + (s.gzip ?? 0), 0),
    islands: scripts.filter((s) => s.island).map((s) => s.island),
    unresolved: scripts.filter((s) => s.gzip === null).map((s) => s.src),
  };
}

export const SISTENT_EXEMPT = "^/projects/sistent/";

/* Pages over the per-page JS budget (missing pages and exempt paths are skipped). */
export function overPageBudget(pages, maxPage, exempt = SISTENT_EXEMPT) {
  const skip = exempt ? new RegExp(exempt) : null;
  return pages.filter((p) => !p.missing && p.gzip > maxPage && !(skip && skip.test(p.url)));
}

function dirBytes(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    n += e.isDirectory() ? dirBytes(p) : fs.statSync(p).size;
  }
  return n;
}

const kb = (b) => `${(b / 1024).toFixed(1)} KB`;

export function report({ pages, base, maxBase, pagefind, maxPage = null, over = [] }) {
  const lines = ["### JavaScript per page (gzip)", "", "| URL | JS (gzip) | scripts | islands |", "|---|---:|---:|---|"];
  for (const p of pages) {
    lines.push(p.missing ? `| \`${p.url}\` | not built | | |` : `| \`${p.url}\` | ${kb(p.gzip)} | ${p.scripts} | ${p.islands.join(", ") || "—"} |`);
  }
  lines.push("", `Every page (no islands): **${kb(base)}** gzip, budget ${kb(maxBase)}: ${base <= maxBase ? "OK" : "**over budget**"}.`);
  if (maxPage != null) {
    lines.push("", `Per page (Sistent docs exempt): budget ${kb(maxPage)}: ${over.length ? `**over budget**: ${over.map((p) => `\`${p.url}\` ${kb(p.gzip)}`).join(", ")}` : "OK"}.`);
  }
  if (pagefind != null) lines.push("", `Pagefind index: **${(pagefind / 1048576).toFixed(1)} MB** (\`public/pagefind\`).`);
  return `${lines.join("\n")}\n`;
}

function main(argv) {
  const get = (f, d) => {
    const i = argv.indexOf(f); return i < 0 ? d : argv[i + 1];
  };
  const publicDir = get("--public", "public");
  const basePath = get("--base-path", "/");
  const maxBase = Number(get("--max-base", 5120));
  const maxPage = argv.includes("--max-page") ? Number(get("--max-page")) : null;
  const exempt = get("--page-exempt", SISTENT_EXEMPT);
  const urlsFile = get("--urls", new URL("./js-budget.urls", import.meta.url).pathname);
  const urls = fs.readFileSync(urlsFile, "utf8").split("\n").map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
  const pages = urls.map((u) => measurePage(publicDir, u, basePath));

  // JS every page loads = the scripts a page with no islands and no section script ships. The 404 page is one.
  const basePage = measurePage(publicDir, "/404.html", basePath);
  const base = basePage.missing ? 0 : basePage.gzip;
  const pf = path.join(publicDir, "pagefind");
  const pagefind = fs.existsSync(pf) ? dirBytes(pf) : null;

  const over = maxPage == null ? [] : overPageBudget(pages, maxPage, exempt);
  const md = report({ pages, base, maxBase, pagefind, maxPage, over });
  process.stdout.write(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  const out = get("--out");
  if (out) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify({ pages, base, maxBase, maxPage, over: over.map((p) => p.url), pagefind }, null, 2));
  }
  const bad = pages.filter((p) => p.unresolved?.length);
  for (const p of bad) console.error(`js-budget: ${p.url} loads scripts missing from ${publicDir}: ${p.unresolved.join(", ")}`);
  if (basePage.missing) {
    console.error("js-budget: no 404.html to measure the every-page JS"); return 1;
  }
  if (base > maxBase) {
    console.error(`js-budget: every-page JS is ${base} B gzip, over the ${maxBase} B budget`); return 1;
  }
  for (const p of over) console.error(`js-budget: ${p.url} loads ${p.gzip} B of JS gzip, over the ${maxPage} B per-page budget`);
  return bad.length || over.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv.slice(2)));
