// Site search (P4 search, Pagefind) and the list-page search boxes: static checks that need no Hugo build.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanExcerpt, statusText, sectionCounts } from "../../assets/js/islands/lib/search-utils.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("cleanExcerpt keeps <mark> and drops every other tag", () => {
  assert.equal(cleanExcerpt("Deploying <mark>Istio</mark>. <img src=x onerror=alert(1)>Done<script>x</script>"),
    "Deploying <mark>Istio</mark>. Donex");
  assert.equal(cleanExcerpt(undefined), "");
});

test("statusText announces the empty, no-result and result states", () => {
  assert.match(statusText("", 0), /^Type to search/);
  assert.equal(statusText("zz", 0), "No results for “zz”.");
  assert.equal(statusText("istio", 1), "1 result for “istio”.");
  assert.equal(statusText("istio", 113), "113 results for “istio”.");
  assert.equal(statusText("istio", 22, "Resources"), "22 results for “istio” in Resources.");
});

test("sectionCounts lists sections with results, most first, ties alphabetical", () => {
  const r = sectionCounts({ section: { News: 3, Blog: 9, Learn: 3, Members: 0 }, category: { AI: 4 } }, 15);
  assert.deepEqual(r, { total: 15, sections: [["Blog", "Blog", 9], ["Learn", "Learn", 3], ["News", "News", 3]] });
  assert.deepEqual(sectionCounts({}, 0), { total: 0, sections: [] });
});

// The list search boxes (blog, news, resources, integrations) share one js-search port, pasted into each section
// script between markers because those scripts are not bundled. All copies must be identical and behave like
// js-search (src/utils/usedataList.js: PrefixIndexStrategy, LowerCaseSanitizer, TfIdfSearchIndex).
const block = (file) => {
  const src = read(file);
  const m = /\/\* js-search:start[\s\S]*?\/\* js-search:end \*\//.exec(src);
  assert.ok(m, `js-search block missing in ${file}`);
  return m[0];
};
const listScripts = ["assets/js/sections/blog.js", "assets/js/sections/news.js", "assets/js/sections/resources.js", "assets/js/sections/integrations.js"];

test("the js-search block is identical in every list script", () => {
  const first = block(listScripts[0]);
  for (const f of listScripts.slice(1)) assert.equal(block(f), first, `${f} differs from ${listScripts[0]}`);
});

test("jsSearch: every query word must start a title word; TF-IDF order; ties keep list order", () => {
  const jsSearch = new Function(`${block(listScripts[0])}\nreturn jsSearch;`)();
  const titles = [
    "Meshery Hits 10,000 GitHub Stars!",
    "Comparing Meshery Models and Meshery Designs",
    "Istio Ingress Gateway in Kubernetes",
    "Meshery's 5,000 Star Milestone",
    "Service Mesh (Istio) patterns for Multitenancy",
  ];
  // "meshery" is a prefix of "meshery" and "meshery's"; the title with two matches ranks first.
  assert.deepEqual(jsSearch(titles, "meshery"), [1, 0, 3]);
  // Prefix, not substring: "esh" matches nothing, "mesh" matches four titles (Meshery x2 counts twice).
  assert.deepEqual(jsSearch(titles, "esh"), []);
  assert.deepEqual(jsSearch(titles, "mesh"), [1, 0, 3, 4]);
  // All words must match, in any order and position.
  assert.deepEqual(jsSearch(titles, "gateway  ISTIO"), [2]);
  // A rarer word weighs more (IDF): "istio" is in 2 of 5 titles, "star" in 2 (Star, Stars), "patterns" in 1.
  assert.deepEqual(jsSearch(titles, "istio patterns"), [4]);
  // No word in the query: nothing, like js-search.
  assert.deepEqual(jsSearch(titles, "!!!"), []);
  assert.deepEqual(jsSearch(titles, "   "), []);
});

test("pages are indexed through partials/search-attrs.html, never tag/category pages, the 404 or alias stubs", () => {
  const baseof = read("layouts/_default/baseof.html");
  assert.match(baseof, /<main id="main"\{\{ partial "search-attrs\.html" \. \| safeHTMLAttr \}\}>/);
  assert.doesNotMatch(baseof, /data-pagefind-body/, "baseof must not index every page unconditionally");
  const attrs = read("layouts/partials/search-attrs.html");
  for (const kind of ["\"term\"", "\"taxonomy\"", "\"404\""]) assert.ok(attrs.includes(kind), `search-attrs.html skips ${kind}`);
  assert.match(attrs, /data-pagefind-body data-pagefind-filter="section:%s"/);
  for (const stub of ["layouts/alias.html", "layouts/_default/redirect.html"]) {
    assert.doesNotMatch(read(stub), /data-pagefind-body/, `${stub} must not be indexed`);
  }
  assert.match(read("layouts/partials/sections/blog/post-header.html"), /data-pagefind-filter="category"/);
});

test("one Pagefind config, used by make index and both CI workflows from hugo/", () => {
  const cfg = read("pagefind.yml");
  for (const sel of ["nav", "form", ".blog-related", ".ig-related"]) assert.ok(cfg.includes(`- "${sel}"`), `pagefind.yml excludes ${sel}`);
  const make = read("Makefile");
  assert.match(make, /^index: build.*\n\tnpx --no-install pagefind --site public$/m);
  const wf = (n) => fs.readFileSync(path.join(root, "..", ".github/workflows", n), "utf8");
  assert.match(wf("hugo-migration.yml"), /working-directory: hugo[\s\S]*npx --no-install pagefind --site public/);
  assert.match(wf("build-hugo-preview.yml"), /working-directory: hugo\n\s+run: \|\n[^\n]*hugo [^\n]*\n\s+npx --no-install pagefind --site public/);
});

test("the search dialog loads its island and the index lazily and follows the base path", () => {
  const dlg = read("layouts/partials/search-dialog.html");
  assert.match(dlg, /data-src="\{\{ \$js\.RelPermalink \}\}"/);
  assert.match(dlg, /data-bundle="\{\{ "pagefind\/" \| partial "functions\/rel\.html" \}\}"/);
  assert.match(dlg, /role="status" aria-live="polite"/);
  assert.doesNotMatch(dlg, /partial "island\.html"/, "declaring the island would load it on page load");
  const main = read("assets/js/main.js");
  assert.match(main, /dlg\.dataset\.src/);
  assert.doesNotMatch(main, /pagefind[/.-]/i, "main.js must not load Pagefind itself");
  const island = read("assets/js/islands/search.js");
  assert.match(island, /import\(.*\$\{bundle\}pagefind\.js`\)/);
  assert.match(island, /baseUrl: base/);
});
