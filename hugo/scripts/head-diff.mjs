#!/usr/bin/env node
/**
 * head-diff.mjs — SEO head parity between the Gatsby site (live, gh-pages) and a Hugo build (P5 SEO parity).
 *
 * For every URL of the URL inventory it compares the tags search engines and link previews read: <title>,
 * meta description, robots, canonical, og:type/title/description/image/url and every twitter:* tag. Redirect stubs are
 * compared by their meta refresh target. Feeds, robots.txt and other file URLs are not HTML and are skipped.
 *
 *   # 1. Snapshot the Gatsby heads (a small JSON file; cache it, the HTML is not kept).
 *   #    From the gh-pages branch (blobless clone, only the needed HTML blobs are fetched, ~1 min):
 *   node scripts/head-diff.mjs snapshot --inventory .bench/url-inventory.json --gh-pages .bench/gh-pages --out .bench/gatsby-heads.json
 *   #    Or from the live site:  --live https://layer5.io [--concurrency 8]
 *   # 2. Diff a built site against it (report mode: always exits 0 unless --fail is given).
 *   node scripts/head-diff.mjs diff --gatsby .bench/gatsby-heads.json --public public --report .bench/head-diff [--fail]
 *
 * --report <prefix> writes <prefix>.md and <prefix>.json. `make head-diff` runs both steps.
 *
 * Expected differences (counted, listed in the report, never "unexpected"):
 *   trailing-slash  canonical / og:url / twitter:url (and redirect targets) end in "/" on Hugo (P1-09).
 *   image-path      og:image / twitter:image name the same image file, but at Hugo's path: Gatsby serves page images
 *                   from /static/<content hash>/<name>.<ext>, Hugo from the page bundle or a processed copy
 *                   (<name>_hu_<hash>.<ext>, resized to 1200 px and converted to WebP when wider). Compared by file
 *                   stem (basename without hash and extension) on the same host; the images are not downloaded.
 *   added           Gatsby's page has no such tag at all (Sistent pages, /embed, …) and Hugo adds one. Not for robots.
 *   gatsby-image-broken  Gatsby's og:image is not a servable URL: a 404 on gh-pages or an inline data: URI.
 *   redirect-chain-collapsed  a Gatsby stub redirects to another stub; Hugo's stub goes to the end of the chain.
 *   accepted        a deliberate change listed in scripts/head-diff.accept (`<url regex> <field regex> # reason`).
 * Unexpected as well: a Hugo og:image/twitter:image on layer5.io that the Hugo build does not contain.
 * Whitespace runs and HTML entities are normalized before comparing; an empty value equals a missing tag.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const FIELDS = ["title", "description", "robots", "canonical", "og:type", "og:title", "og:description", "og:image",
  "og:url"];
const URL_FIELDS = new Set(["canonical", "og:url", "twitter:url"]);
const IMAGE_FIELDS = new Set(["og:image", "twitter:image"]);
// Same rule as verify-urls.mjs: a file URL ends in an extension that starts with a letter.
const FILE_EXT = /\.[a-z][a-z0-9]{1,11}$/i;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”",
  ldquo: "“", ndash: "–", mdash: "—", hellip: "…", copy: "©", reg: "®", trade: "™" };
export const decodeEntities = (s) => String(s).replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") {
    const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : m;
  }
  return NAMED[e.toLowerCase()] ?? m;
});
const clean = (s) => decodeEntities(s).replace(/\s+/g, " ").trim();

// Attributes of one start tag; quoted, single-quoted and unquoted (minified) values, names lower-cased.
export function parseAttrs(s) {
  const out = {};
  for (const m of s.matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
}

/**
 * The SEO tags of one HTML document: { title, description, robots, canonical, og:*, twitter:*, refresh }.
 * Only the part before <body> is read, without scripts, styles and comments; the first occurrence of a tag wins.
 */
export function extractHead(html) {
  let h = String(html);
  const body = h.search(/<body[\s>]/i);
  if (body >= 0) h = h.slice(0, body);
  h = h.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, "");
  const out = {};
  const t = h.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  if (t) out.title = clean(t[1]);
  for (const m of h.matchAll(/<(meta|link)\b([^>]*)>/gi)) {
    const a = parseAttrs(m[2]);
    if (m[1].toLowerCase() === "link") {
      if (/(^|\s)canonical(\s|$)/i.test(a.rel || "") && !("canonical" in out)) out.canonical = clean(a.href || "");
      continue;
    }
    if ((a["http-equiv"] || "").toLowerCase() === "refresh") {
      const u = (a.content || "").match(/url\s*=\s*['"]?([^'"]*)['"]?/i);
      if (u && !("refresh" in out)) out.refresh = clean(u[1]);
      continue;
    }
    const key = (a.property || a.name || "").toLowerCase();
    if (!key || !("content" in a)) continue;
    if (key === "description" || key === "robots" || key.startsWith("og:") || key.startsWith("twitter:")) {
      if (!(key in out)) out[key] = clean(a.content);
    }
  }
  return out;
}

const pathOf = (u) => {
  try {
    return new URL(u, "https://layer5.io/").pathname;
  } catch {
    return u;
  }
};
const hostOf = (u) => {
  try {
    return new URL(u, "https://layer5.io/").host.replace(/^www\./, "");
  } catch {
    return "";
  }
};
const noSlash = (u) => {
  try {
    const x = new URL(u, "https://layer5.io/"); return `${x.host}${x.pathname.replace(/\/+$/, "")}${x.search}`;
  } catch {
    return u.replace(/\/+$/, "");
  }
};

// Stem of an image URL: the file name without Gatsby's /static/<hash>/ folder, Hugo's _hu_<hash> suffix or the extension.
export function imageStem(u) {
  let base = pathOf(u).split("/").pop() || "";
  try {
    base = decodeURIComponent(base);
  } catch { /* keep it encoded */ }
  // Hugo: name_hu_<hash>.ext (processed copy); Gatsby: /static/<hash>/name.ext or a webpack asset name-<32 hex>.ext.
  return base.replace(/\.[a-z0-9]+$/i, "").replace(/_hu_?[0-9a-f]{8,}.*$/i, "").replace(/-[0-9a-f]{32}$/i, "");
}
const IS_SAME_SITE = (u) => /^https?:\/\/(www\.)?layer5\.io(\/|$)/i.test(u);

/** Accept list: `<url regex> <field regex> # reason` per line (scripts/head-diff.accept). */
export function readAccept(txt) {
  return String(txt).split("\n").map((l) => l.match(/^\s*(\S+)\s+(\S+)\s*(?:#\s*(.*))?$/)).filter((m) => m && !m[1].startsWith("#"))
    .map((m) => ({ url: new RegExp(`^(?:${m[1]})$`), field: new RegExp(`^(?:${m[2]})$`), reason: (m[3] || "").trim() }));
}

/**
 * Compare one field. Returns null (same), { kind: 'expected', rule } or { kind: 'unexpected' }.
 * Gatsby and Hugo values are normalized strings or undefined.
 */
export function compareField(field, g, h, ctx = {}) {
  const a = g ?? "", b = h ?? "";
  if (a === b) return null;
  if (!a && b && field !== "robots" && field !== "refresh") return { kind: "expected", rule: "added" };
  if (a && b && IMAGE_FIELDS.has(field) && (/^data:/i.test(a) || (ctx.gatsbyImageServed && ctx.gatsbyImageServed[a] === false))) {
    return { kind: "expected", rule: "gatsby-image-broken" };
  }
  if (a && b && (URL_FIELDS.has(field) || field === "refresh")) {
    // Same production URL apart from the trailing slash (P1-09). The Hugo value must stay absolute where Gatsby's is.
    const absA = /^https?:/i.test(a), absB = /^https?:/i.test(b);
    if (absA === absB && noSlash(a) === noSlash(b)) return { kind: "expected", rule: "trailing-slash" };
    if (field === "refresh" && pathOf(a).replace(/\/+$/, "") === pathOf(b).replace(/\/+$/, "") && hostOf(a) === hostOf(b)) {
      return { kind: "expected", rule: "trailing-slash" };
    }
  }
  if (a && b && IMAGE_FIELDS.has(field) && /^https?:/i.test(b) && hostOf(a) === hostOf(b) && imageStem(a) === imageStem(b)) {
    return { kind: "expected", rule: "image-path" };
  }
  return { kind: "unexpected" };
}

/** Diff two heads. Redirect stubs compare their refresh target only; pages every SEO field. ctx: see compareField. */
export function diffHeads(g, h, ctx = {}) {
  const diffs = [];
  if (g.refresh !== undefined || h.refresh !== undefined) {
    if (g.refresh === undefined || h.refresh === undefined) {
      return [{ field: "refresh", gatsby: g.refresh, hugo: h.refresh, kind: "unexpected", rule: g.refresh === undefined ? "redirect-on-hugo-only" : "page-on-hugo-only" }];
    }
    let r = compareField("refresh", g.refresh, h.refresh, ctx);
    // Gatsby redirects to another redirect; Hugo goes straight to the end of the chain.
    const final = r && r.kind === "unexpected" && ctx.gatsbyFinal ? ctx.gatsbyFinal(g.refresh) : null;
    if (final && final !== g.refresh && compareField("refresh", final, h.refresh)?.kind !== "unexpected") {
      r = { kind: "expected", rule: "redirect-chain-collapsed" };
    }
    if (r) diffs.push({ field: "refresh", gatsby: g.refresh, hugo: h.refresh, ...r });
    return diffs;
  }
  const keys = new Set(FIELDS);
  for (const k of [...Object.keys(g), ...Object.keys(h)]) if (k.startsWith("twitter:")) keys.add(k);
  for (const field of keys) {
    if (field.startsWith("_")) continue;
    let r = compareField(field, g[field], h[field], ctx);
    if ((!r || r.kind === "expected") && IMAGE_FIELDS.has(field) && h[field] && IS_SAME_SITE(h[field]) && ctx.hugoHas && !ctx.hugoHas(h[field])) {
      r = { kind: "unexpected", rule: "hugo-image-missing" };
    }
    if (r && r.kind === "unexpected" && ctx.accept) {
      const hit = ctx.accept.find((x) => x.url.test(ctx.url) && x.field.test(field));
      if (hit) r = { kind: "expected", rule: `accepted: ${hit.reason || "listed in head-diff.accept"}` };
    }
    if (r) diffs.push({ field, gatsby: g[field], hugo: h[field], ...r });
  }
  return diffs;
}

// '/a/b/' → 'a/b/index.html'; '/' → 'index.html'. File URLs (feeds, robots.txt) are not pages.
export const htmlFileFor = (u) => (FILE_EXT.test(u) ? null : `${u.replace(/^\/+/, "").replace(/\/?$/, "/")}index.html`.replace(/^\/index/, "index"));

const opts = (argv) => {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2); o[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else o._.push(argv[i]);
  }
  return o;
};
const inventoryUrls = (p) => JSON.parse(fs.readFileSync(p, "utf8")).urls.map((x) => x.url);

// Gatsby heads from a blobless gh-pages clone: fetch only the needed HTML blobs (batched), parse them, keep the heads.
function snapshotGhPages(dir, urls) {
  const git = (args, input) => {
    const r = spawnSync("git", ["-C", dir, ...args], { input, maxBuffer: 1 << 30, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } });
    if (r.status !== 0 && !args.includes("cat-file")) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout;
  };
  const commit = git(["rev-parse", "HEAD"]).toString().trim();
  const tree = new Map();
  for (const line of git(["-c", "core.quotePath=false", "ls-tree", "-r", "-z", "HEAD"]).toString().split("\0")) {
    const m = line.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/);
    if (m) tree.set(m[2], m[1]);
  }
  const want = new Map();
  for (const u of urls) {
    const f = htmlFileFor(u); if (f && tree.has(f)) want.set(u, tree.get(f));
  }
  const oids = [...new Set(want.values())];
  for (let i = 0; i < oids.length; i += 500) {
    git(["-c", "fetch.negotiationAlgorithm=noop", "fetch", "-q", "--no-tags", "--no-write-fetch-head", "--recurse-submodules=no",
      "--filter=blob:none", "--stdin", "origin"], oids.slice(i, i + 500).join("\n") + "\n");
  }
  const heads = new Map();
  for (let i = 0; i < oids.length; i += 100) {
    const out = git(["cat-file", "--batch"], oids.slice(i, i + 100).join("\n") + "\n");
    let p = 0;
    while (p < out.length) {
      const nl = out.indexOf(10, p);
      const [oid, type, size] = out.subarray(p, nl).toString().split(" ");
      if (type !== "blob") {
        p = nl + 1; continue;
      }
      const n = Number(size);
      heads.set(oid, extractHead(out.subarray(nl + 1, nl + 1 + n).toString("utf8")));
      p = nl + 1 + n + 1;
    }
  }
  const pages = {};
  for (const u of urls) {
    if (!htmlFileFor(u)) continue;
    const oid = want.get(u);
    pages[u] = oid && heads.has(oid) ? heads.get(oid) : null;
  }
  // Whether each same-site og/twitter image is a file of the deployed site (some live pages name images that 404).
  const images = {};
  for (const h of Object.values(pages)) {
    for (const f of IMAGE_FIELDS) {
      const v = h && h[f];
      if (v && IS_SAME_SITE(v) && !(v in images)) {
        let p = pathOf(v).replace(/^\//, "");
        try {
          p = decodeURIComponent(p);
        } catch { /* keep */ }
        images[v] = tree.has(p) || tree.has(`${p.replace(/\/$/, "")}/index.html`);
      }
    }
  }
  return { source: `gh-pages ${commit}`, pages, images };
}

async function snapshotLive(origin, urls, concurrency) {
  const list = urls.filter(htmlFileFor);
  const pages = {};
  let next = 0;
  const worker = async () => {
    while (next < list.length) {
      const u = list[next++];
      try {
        const r = await fetch(new URL(u, origin), { redirect: "manual" });
        pages[u] = r.ok ? extractHead(await r.text()) : null;
      } catch {
        pages[u] = null;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  const images = {};
  const imgs = [...new Set(Object.values(pages).flatMap((h) => [...IMAGE_FIELDS].map((f) => h && h[f]).filter((v) => v && IS_SAME_SITE(v))))];
  next = 0;
  const head = async () => {
    while (next < imgs.length) {
      const v = imgs[next++];
      try {
        images[v] = (await fetch(v, { method: "HEAD" })).ok;
      } catch {
        images[v] = false;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, head));
  return { source: `live ${origin}`, pages, images };
}

/**
 * Diff a snapshot against a built site. readHugo(url) → HTML or null; hugoHas(absolute URL) → whether the build has
 * that file; accept: readAccept() rules. Returns the report object.
 */
export function diffSite(snapshot, readHugo, { hugoHas, accept = [] } = {}) {
  const rows = [];
  const counts = { urls: 0, compared: 0, same: 0, expectedOnly: 0, unexpected: 0, skipped: 0, missingHugo: 0 };
  const rules = {};
  // Where a Gatsby redirect chain ends (refresh targets that are themselves Gatsby redirect stubs).
  const gatsbyFinal = (target) => {
    let t = target;
    for (let i = 0; i < 5; i++) {
      const key = `${pathOf(t).replace(/\/?$/, "/")}`;
      const next = snapshot.pages[key]?.refresh;
      if (!next) break;
      t = next;
    }
    return t;
  };
  for (const [url, g] of Object.entries(snapshot.pages)) {
    counts.urls++;
    if (!g) {
      counts.skipped++; rows.push({ url, status: "skipped", reason: "not served by Gatsby" }); continue;
    }
    const html = readHugo(url);
    if (html == null) {
      counts.missingHugo++; counts.unexpected++; rows.push({ url, status: "unexpected", reason: "missing in Hugo build" }); continue;
    }
    counts.compared++;
    const diffs = diffHeads(g, extractHead(html), { url, accept, hugoHas, gatsbyImageServed: snapshot.images || {}, gatsbyFinal });
    for (const d of diffs) if (d.kind === "expected") rules[`${d.rule} (${d.field})`] = (rules[`${d.rule} (${d.field})`] || 0) + 1;
    const bad = diffs.filter((d) => d.kind === "unexpected");
    if (bad.length) {
      counts.unexpected++; rows.push({ url, status: "unexpected", diffs });
    } else if (diffs.length) {
      counts.expectedOnly++; rows.push({ url, status: "expected", diffs });
    } else counts.same++;
  }
  return { source: snapshot.source, counts, expectedRules: rules, rows };
}

export function markdownReport(r) {
  const esc = (s) => (s === undefined ? "_(none)_" : `\`${String(s).slice(0, 300).replace(/`/g, "'").replace(/\|/g, "\\|")}\``);
  const L = ["# Head diff: Gatsby vs Hugo", "", `Gatsby source: ${r.source}`, "",
    "| URLs | compared | identical | expected differences only | **unexpected** | skipped (not on Gatsby) | missing in Hugo |",
    "|---|---|---|---|---|---|---|",
    `| ${r.counts.urls} | ${r.counts.compared} | ${r.counts.same} | ${r.counts.expectedOnly} | **${r.counts.unexpected}** | ${r.counts.skipped} | ${r.counts.missingHugo} |`,
    "", "## Expected differences", "", "| rule (field) | pages |", "|---|---|",
    ...Object.entries(r.expectedRules).sort().map(([k, v]) => `| ${k} | ${v} |`), ""];
  const byField = {};
  for (const row of r.rows) for (const d of row.diffs || []) if (d.kind === "unexpected") byField[d.field] = (byField[d.field] || 0) + 1;
  L.push("## Unexpected differences", "");
  if (!r.counts.unexpected) L.push("None.", "");
  else {
    L.push("| field | pages |", "|---|---|", ...Object.entries(byField).sort().map(([k, v]) => `| ${k} | ${v} |`), "");
    for (const row of r.rows.filter((x) => x.status === "unexpected")) {
      L.push(`### ${row.url}`, "");
      if (row.reason) {
        L.push(row.reason, ""); continue;
      }
      L.push("| field | Gatsby | Hugo |", "|---|---|---|");
      for (const d of row.diffs.filter((x) => x.kind === "unexpected")) L.push(`| ${d.field} | ${esc(d.gatsby)} | ${esc(d.hugo)} |`);
      L.push("");
    }
  }
  return L.join("\n");
}

async function main(argv) {
  const o = opts(argv);
  const cmd = o._[0];
  if (cmd === "snapshot") {
    const urls = inventoryUrls(o.inventory || ".bench/url-inventory.json");
    const snap = o.live ? await snapshotLive(o.live, urls, Number(o.concurrency) || 8) : snapshotGhPages(o["gh-pages"] || ".bench/gh-pages", urls);
    const out = o.out || ".bench/gatsby-heads.json";
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), ...snap }, null, 1) + "\n");
    const n = Object.values(snap.pages);
    console.log(`head-diff snapshot: ${n.filter(Boolean).length} Gatsby pages (${n.filter((x) => !x).length} not served) from ${snap.source} → ${out}`);
    return 0;
  }
  if (cmd === "diff") {
    const snap = JSON.parse(fs.readFileSync(o.gatsby || ".bench/gatsby-heads.json", "utf8"));
    const pub = o.public || "public";
    const readHugo = (u) => {
      const f = path.join(pub, htmlFileFor(u));
      return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
    };
    const hugoHas = (abs) => {
      let p = pathOf(abs);
      try {
        p = decodeURIComponent(p);
      } catch { /* keep */ }
      const f = path.join(pub, p);
      return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, "index.html")));
    };
    const acceptFile = o.accept || (fs.existsSync("scripts/head-diff.accept") ? "scripts/head-diff.accept" : null);
    const accept = acceptFile ? readAccept(fs.readFileSync(acceptFile, "utf8")) : [];
    const r = diffSite(snap, readHugo, { hugoHas, accept });
    const md = markdownReport(r);
    if (o.report) {
      fs.mkdirSync(path.dirname(o.report), { recursive: true });
      fs.writeFileSync(`${o.report}.md`, md + "\n");
      fs.writeFileSync(`${o.report}.json`, JSON.stringify(r, null, 1) + "\n");
    }
    const c = r.counts;
    console.log(`head-diff: ${c.urls} URLs, ${c.compared} compared, ${c.same} identical, ${c.expectedOnly} expected differences only, ${c.unexpected} UNEXPECTED (${c.missingHugo} missing in Hugo), ${c.skipped} skipped`);
    for (const [k, v] of Object.entries(r.expectedRules).sort()) console.log(`  expected: ${k}: ${v}`);
    if (o.verbose || !o.report) console.log(md);
    return o.fail && c.unexpected ? 1 : 0;
  }
  console.error("Usage: head-diff.mjs snapshot [--inventory <json>] (--gh-pages <clone> | --live <origin> [--concurrency n]) [--out <json>]\n"
    + "       head-diff.mjs diff [--gatsby <snapshot json>] [--public <dir>] [--accept <file>] [--report <prefix>] [--fail] [--verbose]");
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main(process.argv.slice(2)).then((c) => process.exit(c));
