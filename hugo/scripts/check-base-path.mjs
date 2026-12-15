#!/usr/bin/env node
/**
 * check-base-path.mjs — every internal link of a site built under a baseURL sub-path stays under that sub-path.
 *
 *   hugo --baseURL https://layer5.io/hugo-preview/pr-1/ -d public
 *   node scripts/check-base-path.mjs --public public --base /hugo-preview/pr-1/
 *
 * Resolves every href/src of every page (redirect stubs skipped) against the page's own URL and fails when one leaves
 * the base path: such a link works on layer5.io but sends a PR-preview or local visitor to the live site, or to a 404.
 * Same-site absolute links (https://layer5.io/…) in <a href> count as escapes too. Zero dependencies.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function escapes(html, pageURL, base) {
  const out = [];
  for (const m of html.matchAll(/<a\s[^>]*\bhref="?https?:\/\/(?:www\.)?layer5\.io(\/[^"\s>]*)?/gi)) out.push(`https://layer5.io${m[1] ?? "/"}`);
  for (const m of html.matchAll(/\s(?:href|src)="?([^"\s>]+)/g)) {
    const v = m[1].replace(/&amp;/g, "&");
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(v) || v.includes("{{")) continue;
    if (!new URL(v, pageURL).pathname.startsWith(base)) out.push(v);
  }
  return out;
}

function main(argv) {
  const get = (f, d) => {
    const i = argv.indexOf(f); return i < 0 ? d : argv[i + 1];
  };
  const pub = get("--public", "public");
  const base = get("--base", "/");
  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p);
  });
  walk(pub);
  const bad = new Map();
  for (const f of files) {
    const rel = path.relative(pub, f).split(path.sep).join("/").replace(/index\.html$/, "");
    if (rel.startsWith("mail/")) continue; // static email archives mounted verbatim from ../static
    const html = fs.readFileSync(f, "utf8");
    if (html.length < 800 && /http-equiv="?refresh/i.test(html)) continue; // alias stub
    for (const v of escapes(html, new URL(base + rel, "https://preview.test"), base)) {
      if (!bad.has(v)) bad.set(v, `/${rel}`);
    }
  }
  console.log(`check-base-path: ${files.length} pages, ${bad.size} distinct link(s) leave ${base}`);
  for (const [v, page] of [...bad].slice(0, 50)) console.log(`  ${v}  (e.g. on ${page})`);
  return bad.size ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv.slice(2)));
