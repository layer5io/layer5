#!/usr/bin/env node
/**
 * check-links.mjs — internal link check for the built site (replaces lychee --offline in CI).
 *
 *   node scripts/check-links.mjs --public public [--inventory .bench/url-inventory.json] [--allow scripts/verify-urls.allow]
 *        [--known scripts/check-links.known] [--lycheeignore ../.lycheeignore]
 *
 * Every root-relative or https://layer5.io/ href/src/srcset candidate in public/**.html must resolve to a built file, page or alias stub. A link to a URL the
 * live site serves but Hugo doesn't build yet is "pending", not broken: it is in the URL inventory and its collection
 * (collectionOf in verify-urls.mjs) is on the verify-urls allow-list. The ported header and footer link to live pages
 * long before Phase 3 builds them. Anything else is broken and exits 1. Without --inventory, the allow-list alone
 * decides what is pending.
 *
 * --known lists link targets that are 404 on the live Gatsby site too (bugs in the source content, kept for parity).
 * They are reported but don't fail the check. The list only shrinks: fix the content upstream, then delete the line.
 *
 * --lycheeignore writes one regex per pending and known target, so lychee (which can't tell those from broken links)
 * stays a strict gate for everything else. Run lychee from the directory that holds the file.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { norm, served, collectionOf, readAllowList } from "./verify-urls.mjs";

/**
 * Internal link targets in an HTML string: root-relative paths and absolute https://layer5.io/ links (the ported
 * header and footer use those; after cutover they point at this build). Protocol-relative `//host` links are external.
 */
const INTERNAL = /^(?:https?:\/\/(?:www\.)?layer5\.io(\/[^#?\s]*)?(?=[/#?\s]|$)|(\/(?!\/)[^#?\s]*))/;
const refOf = (raw) => {
  const m = INTERNAL.exec(raw.replace(/&amp;/g, "&")); // attribute values are HTML-escaped (e.g. file names with &)
  return m ? norm(m[1] ?? m[2] ?? "/") : null;
};
export const internalRefs = (html) => [
  ...[...html.matchAll(/\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => refOf(m[1] ?? m[2] ?? m[3])),
  // srcset / imagesrcset: comma-separated candidates "url [descriptor]"
  ...[...html.matchAll(/\s(?:srcset|imagesrcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
    .flatMap((m) => (m[1] ?? m[2] ?? m[3]).split(/,\s+|,(?=\/)/).map((c) => refOf(c.trim().split(/\s+/)[0] || ""))),
].filter(Boolean);

/**
 * pages: iterable of [page path, html]; has(url): truthy when the build serves url; allow: Set of collection names;
 * live: Set of inventory URLs, or null. Returns the number of checked targets and the broken and pending ones,
 * each url → pages that link to it.
 */
/** lychee exclusion regexes for root-relative targets: the path, with or without its trailing slash, at the end of the URL. */
export const lycheeIgnore = (urls) => [...urls].sort()
  .map((u) => `${u.replace(/\/$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") || ""}/?$`);

export const PREVIEW_EXCLUDED = /\.(?:zip|pdf)$/i;

export function checkLinks({ pages, has, allow = new Set(), live = null, ignore = null }) {
  const broken = new Map(), pending = new Map();
  let refs = 0;
  for (const [page, html] of pages) {
    for (const url of new Set(internalRefs(html))) {
      refs++;
      if (ignore && ignore.test(url)) continue;
      if (has(url)) continue;
      const known = allow.has(collectionOf(url)) && (!live || live.has(url));
      const bucket = known ? pending : broken;
      if (!bucket.has(url)) bucket.set(url, []);
      bucket.get(url).push(page);
    }
  }
  return { refs, broken, pending };
}

function* htmlFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p); else if (e.name.endsWith(".html")) yield p;
  }
}

function main() {
  const a = process.argv.slice(2); const get = (f, d) => {
    const i = a.indexOf(f); return i < 0 ? d : a[i + 1];
  };
  const pub = get("--public", "public");
  if (!fs.existsSync(pub)) {
    console.error(`No built site at ${pub}; run hugo first.`); process.exit(2);
  }
  const allowPath = get("--allow", "scripts/verify-urls.allow");
  const allow = fs.existsSync(allowPath) ? readAllowList(fs.readFileSync(allowPath, "utf8")) : new Set();
  const inv = get("--inventory");
  const live = inv && fs.existsSync(inv) ? new Set(JSON.parse(fs.readFileSync(inv, "utf8")).urls.map((u) => norm(u.url))) : null;
  const pages = (function* () {
    for (const f of htmlFiles(pub)) yield ["/" + path.relative(pub, f).split(path.sep).join("/"), fs.readFileSync(f, "utf8")];
  })();
  const cache = new Map();
  const has = (u) => (cache.has(u) ? cache.get(u) : cache.set(u, served(pub, u)).get(u));
  const preview = a.includes("--preview") || process.env.HUGO_ENV === "preview";
  const r = checkLinks({ pages, has, allow, live, ignore: preview ? PREVIEW_EXCLUDED : null });
  const knownPath = get("--known", "scripts/check-links.known");
  const known = fs.existsSync(knownPath)
    ? new Set(fs.readFileSync(knownPath, "utf8").split("\n").map((l) => l.replace(/#.*/, "").trim()).filter(Boolean).map(norm))
    : new Set();
  const knownHit = new Map([...r.broken].filter(([u]) => known.has(u)));
  for (const u of knownHit.keys()) r.broken.delete(u);
  const staleKnown = [...known].filter((u) => !knownHit.has(u));
  const ignoreFile = get("--lycheeignore");
  if (ignoreFile) {
    const lines = lycheeIgnore([...r.pending.keys(), ...knownHit.keys()]);
    fs.writeFileSync(ignoreFile, `# Generated by hugo/scripts/check-links.mjs: pending (live, not built yet) and known (404 on live too) targets.\n${lines.join("\n")}\n`);
  }

  const show = (m, n = 3) => [...m].sort((x, y) => y[1].length - x[1].length)
    .map(([u, from]) => `  ${u}  (${from.length} page${from.length > 1 ? "s" : ""}, e.g. ${from.slice(0, n).join(", ")})`);
  console.log(`${r.refs} internal link targets checked  pending (live, not migrated yet): ${r.pending.size}  known (404 on live too): ${knownHit.size}  BROKEN: ${r.broken.size}`);
  if (knownHit.size) {
    console.log(`\nKnown broken (404 on the live site too, ${knownPath}):`); show(knownHit, 1).forEach((l) => console.log(l));
  }
  if (staleKnown.length) console.log(`\nStale ${knownPath} entries (no longer linked or now built; delete them):\n  ${staleKnown.join("\n  ")}`);
  if (!live) console.log("(no --inventory: links into allow-listed collections count as pending without checking they are live URLs)");
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Internal links\n${r.refs} targets · pending ${r.pending.size} · **BROKEN: ${r.broken.size}**\n\n`);
  }
  if (r.broken.size) {
    console.log("\nBroken internal links:"); show(r.broken).forEach((l) => console.log(l)); process.exit(1);
  }
  console.log("\nOK: no broken internal links.");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
