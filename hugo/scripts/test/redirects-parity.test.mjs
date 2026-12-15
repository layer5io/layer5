// Phase 5 redirect parity (static): every live redirect source (src/utils/redirects.yaml + redirect_from) is declared
// in the Hugo sources (content/redirects stubs or page `aliases`) and resolves in ONE hop to the final URL live sends it
// to (scripts/redirects.expected). The build-level check is scripts/check-redirects.mjs --public <dir>.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseExpected, refreshTarget, stripBase, checkBuild, collectSources, normTarget,
} from "../check-redirects.mjs";
import { pageAliases, resolveRedirects, normalizeTarget } from "../generate-redirects.mjs";
import { norm } from "../verify-urls.mjs";

const HUGO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REPO = path.resolve(HUGO, "..");
const read = (p) => fs.readFileSync(p, "utf8");
// A redirect whose source is a file URL lives at <file>/ in Hugo (GitHub Pages serves /sitemap.xml/index.html).
const key = (u) => norm(/\.[a-z][a-z0-9]{1,11}\/$/i.test(u) ? u.slice(0, -1) : u);
const expected = parseExpected(read(path.join(HUGO, "scripts/redirects.expected")));

function* files(dir, re) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* files(p, re); else if (re.test(e.name)) yield p;
  }
}

/** Every redirect the Hugo sources declare: [{ from, to, file }]. */
function hugoDeclarations() {
  const out = [];
  const content = path.join(HUGO, "content");
  for (const f of files(content, /\.(md|html)$/)) {
    const rel = path.relative(HUGO, f);
    const text = read(f);
    if (/^layout:\s*"?redirect"?\s*$/m.test(text)) {
      const url = /^url:\s*"?([^"\n]+)"?/m.exec(text)?.[1];
      const target = /^target:\s*"?([^"\n]+)"?/m.exec(text)?.[1];
      if (url && target) out.push({ from: key(url), to: normTarget(target), file: rel });
      continue;
    }
    const { url, aliases } = pageAliases(text);
    for (const a of aliases) out.push({ from: norm(a), to: url ? norm(url) : null, file: rel });
  }
  return out;
}

test("redirects.expected lists every redirects.yaml and redirect_from source of the Gatsby site", (t) => {
  const yamlPath = path.join(REPO, "src/utils/redirects.yaml");
  if (!fs.existsSync(yamlPath)) return t.skip("no ../src (Gatsby sources) in this checkout");
  const collections = [];
  for (const d of ["src/collections", "content-learn"].map((x) => path.join(REPO, x)).filter(fs.existsSync)) {
    for (const f of files(d, /\.mdx?$/)) collections.push({ file: path.relative(REPO, f), text: read(f) });
  }
  const sources = collectSources({ yamlText: read(yamlPath), collections });
  assert.ok(sources.length >= 100, `found only ${sources.length} redirect declarations`);
  const missing = [...new Set(sources.map((s) => norm(s.from)))].filter((u) => !expected.has(u));
  assert.deepEqual(missing, [], "add these to scripts/redirects.expected (node scripts/check-redirects.mjs --snapshot-live)");
});

test("Hugo declares every live redirect source, to the live final target, in one hop", () => {
  const decl = hugoDeclarations();
  const bySource = new Map();
  for (const d of decl) {
    if (!bySource.has(d.from)) bySource.set(d.from, []);
    bySource.get(d.from).push(d);
  }
  const problems = [];
  for (const [from, list] of bySource) {
    const targets = new Set(list.map((d) => d.to));
    if (list.length > 1) problems.push(`${from} declared ${list.length}× (Hugo writes one file): ${list.map((d) => d.file).join(", ")}`);
    if (targets.size > 1) problems.push(`${from} has conflicting targets ${[...targets].join(" / ")}`);
  }
  for (const [from, to] of expected) {
    const list = bySource.get(from);
    if (!list) {
      problems.push(`${from} → ${to}: not declared (add it to the target page's aliases or content/redirects)`); continue;
    }
    const got = list[0].to;
    if (got !== to) problems.push(`${from} → ${got}, live → ${to} (${list[0].file})`);
    if (bySource.has(got)) problems.push(`${from} → ${got} is a chain: ${got} is itself a redirect`);
  }
  for (const from of bySource.keys()) if (!expected.has(from)) problems.push(`${from} is a Hugo redirect that is not in scripts/redirects.expected`);
  assert.deepEqual(problems, []);
});

test("stub templates: meta refresh (base-relative) + absolute canonical + noindex", () => {
  for (const f of ["layouts/alias.html", "layouts/_default/redirect.html"]) {
    const src = read(path.join(HUGO, f));
    assert.match(src, /<meta name="robots" content="noindex">/, f);
    assert.match(src, /<link rel="canonical" href="\{\{ (\.Permalink|\$abs) \}\}">/, `${f}: canonical stays absolute`);
    assert.match(src, /http-equiv="refresh" content="0; url=\{\{ (\.Page\.RelPermalink|\$to) \}\}"/, f);
  }
  assert.match(read(path.join(HUGO, "layouts/_default/redirect.html")), /\$to := partial "functions\/href.html" \$target/);
});

test("refreshTarget reads Gatsby (quoted) and Hugo (minified, unquoted) stubs", () => {
  assert.equal(refreshTarget("<meta http-equiv=\"refresh\" content=\"0; URL='/learn/service-mesh-books'\" />"), "/learn/service-mesh-books");
  assert.equal(refreshTarget("<meta http-equiv=refresh content=\"0; url=/company/about/\">"), "/company/about/");
  assert.equal(refreshTarget("<meta charset=utf-8><title>x</title>"), null);
});

test("stripBase removes the PR-preview base path and the production origin", () => {
  assert.equal(stripBase("/hugo-preview/pr-1/company/about/", "/hugo-preview/pr-1/"), "/company/about/");
  assert.equal(stripBase("https://layer5.io/company/about/"), "/company/about/");
  assert.equal(stripBase("https://www.kanvas.new"), "https://www.kanvas.new");
});

test("checkBuild: match, wrong target, missing stub, chain, missing noindex, file source served as <file>/index.html", () => {
  const stub = (to) => `<link rel=canonical href=https://layer5.io${to}><meta name=robots content=noindex><meta http-equiv=refresh content="0; url=/pr/${to.slice(1)}">`;
  const site = {
    "a/index.html": stub("/b/"), "b/index.html": "<h1>B</h1>", "c/index.html": stub("/a/"), "d/index.html": stub("/x/"),
    "e/index.html": "<meta http-equiv=refresh content=\"0; url=/pr/b/\">", "sitemap.xml/index.html": stub("/b/"),
  };
  const expectedMap = new Map([["/a/", "/b/"], ["/c/", "/a/"], ["/d/", "/b/"], ["/e/", "/b/"], ["/f/", "/b/"], ["/sitemap.xml", "/b/"]]);
  const r = checkBuild({ expected: expectedMap, read: (p) => site[p] ?? null, base: "/pr/" });
  const why = Object.fromEntries(r.failures.map((f) => [f.from, f.why]));
  assert.equal(r.checked, 6);
  assert.equal(r.ok, 2);
  assert.match(why["/c/"], /chain/);
  assert.match(why["/d/"], /refreshes to \/x\//);
  assert.match(why["/e/"], /canonical|noindex/);
  assert.match(why["/f/"], /no stub/);
});

test("generate-redirects resolves chains through other redirects and page aliases, and skips alias-served sources", () => {
  const aliases = new Map([["/case/old/", "/case/new/"], ["/books/x/", "/learn/books/x/"]]);
  const r = resolveRedirects([
    { url: "/a/", target: "/case/old" },
    { url: "/b/", target: "/a" },
    { url: "/books/x/", target: "/learn/books/x" },
    { url: "/p.html", target: "https://www.kanvas.new" },
  ], aliases);
  assert.deepEqual(r, [
    { url: "/a/", target: "/case/new/" },
    { url: "/b/", target: "/case/new/" },
    { url: "/p.html", target: "https://www.kanvas.new" },
  ]);
  assert.equal(normalizeTarget("/company/about"), "/company/about/");
  assert.deepEqual(pageAliases("---\nurl: /x/\naliases:\n  - /Old/\n  - \"/y\"\n---\n"), { url: "/x/", aliases: ["/Old/", "/y/"] });
});
