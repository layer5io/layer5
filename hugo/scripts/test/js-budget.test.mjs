// P4-00: JS-per-page report (scripts/js-budget.mjs) and the islands pipeline wiring.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { pageScripts, scriptFile, measurePage, report, overPageBudget } from "../js-budget.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("pageScripts keeps local scripts and island names, skips inline and external ones", () => {
  const html = `<script>inline()</script><script src="/js/site.abc.js" defer></script>
    <script type="module" src="/js/islands/calendar.1.js" data-island-script="calendar"></script>
    <script src="https://www.googletagmanager.com/gtm.js"></script><script src="//cdn.example/x.js"></script>`;
  assert.deepEqual(pageScripts(html), [
    { src: "/js/site.abc.js", island: null },
    { src: "/js/islands/calendar.1.js", island: "calendar" },
  ]);
});

test("scriptFile strips a PR-preview base path", () => {
  assert.equal(scriptFile("/p", "/hugo-preview/pr-1/js/a.js", "/hugo-preview/pr-1/"), path.join("/p", "js/a.js"));
  assert.equal(scriptFile("/p", "/js/a.js?v=1"), path.join("/p", "js/a.js"));
});

test("measurePage sums gzip sizes and reports missing pages and scripts", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jsb-"));
  fs.mkdirSync(path.join(dir, "js"));
  fs.mkdirSync(path.join(dir, "a"));
  fs.writeFileSync(path.join(dir, "js/s.js"), "console.log(1);".repeat(50));
  fs.writeFileSync(path.join(dir, "a/index.html"), "<script src=\"/js/s.js\"></script><script type=\"module\" src=\"/js/gone.js\" data-island-script=\"x\"></script>");
  const m = measurePage(dir, "/a/");
  assert.equal(m.scripts, 2);
  assert.ok(m.gzip > 0 && m.gzip < 200);
  assert.deepEqual(m.islands, ["x"]);
  assert.deepEqual(m.unresolved, ["/js/gone.js"]);
  assert.deepEqual(measurePage(dir, "/nope/"), { url: "/nope/", missing: true });
  fs.rmSync(dir, { recursive: true });
});

test("report flags an over-budget base and prints the Pagefind size", () => {
  const md = report({ pages: [{ url: "/", gzip: 2048, scripts: 1, islands: [] }, { url: "/x/", missing: true }], base: 6000, maxBase: 5120, pagefind: 3 * 1048576 });
  assert.match(md, /\| `\/` \| 2\.0 KB \| 1 \| — \|/);
  assert.match(md, /`\/x\/` \| not built/);
  assert.match(md, /\*\*over budget\*\*/);
  assert.match(md, /Pagefind index: \*\*3\.0 MB\*\*/);
});

test("overPageBudget flags pages over --max-page, except Sistent docs and missing pages", () => {
  const pages = [
    { url: "/", gzip: 9000, scripts: 1, islands: [] },
    { url: "/community/calendar/", gzip: 72000, scripts: 1, islands: [] },
    { url: "/projects/sistent/components/button/", gzip: 1958000, scripts: 1, islands: [] },
    { url: "/gone/", missing: true },
  ];
  assert.deepEqual(overPageBudget(pages, 51200).map((p) => p.url), ["/community/calendar/"]);
  assert.deepEqual(overPageBudget(pages, 51200, "").map((p) => p.url), ["/community/calendar/", "/projects/sistent/components/button/"]);
  assert.deepEqual(overPageBudget(pages, 51200, "^/(projects/sistent|community/calendar)/"), []);
  const md = report({ pages, base: 4000, maxBase: 5120, maxPage: 51200, over: overPageBudget(pages, 51200) });
  assert.match(md, /Per page \(Sistent docs exempt\): budget 50\.0 KB: \*\*over budget\*\*: `\/community\/calendar\/` 70\.3 KB/);
  assert.match(report({ pages: [], base: 1, maxBase: 5120, maxPage: 51200, over: [] }), /budget 50\.0 KB: OK/);
  assert.doesNotMatch(report({ pages: [], base: 1, maxBase: 5120 }), /Per page/);
});

test("CLI creates missing parent directory for --out report", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jsb-cli-"));
  try {
    const pub = path.join(dir, "public");
    fs.mkdirSync(pub, { recursive: true });
    fs.writeFileSync(path.join(pub, "404.html"), "<html></html>");
    const urls = path.join(dir, "urls.txt");
    fs.writeFileSync(urls, "/\n");
    const outFile = path.join(dir, "nested/dir/js-budget.json");
    execFileSync(process.execPath, [path.join(root, "scripts/js-budget.mjs"), "--public", pub, "--urls", urls, "--out", outFile]);
    assert.ok(fs.existsSync(outFile));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("islands load only through partials/island.html and render once from scripts.html", () => {
  assert.match(read("layouts/partials/scripts.html"), /partial "islands\.html"/);
  assert.match(read("layouts/partials/islands.html"), /js\.Build/);
  assert.match(read("layouts/partials/island.html"), /Store\.SetInMap "islands"/);
  assert.ok(!fs.existsSync(path.join(root, "static/js")), "static/js is gone: page JS goes through js.Build (assets/js)");
  // Every island entry is declared by some template or front matter, so none is dead weight.
  const texts = [];
  const walk = (d, ext) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) walk(p, ext); else if (ext.test(p)) texts.push(read(p));
  });
  walk("layouts", /\.html$/);
  walk("content", /\.md$/);
  const all = texts.join("\n");
  for (const f of fs.readdirSync(path.join(root, "assets/js/islands")).filter((n) => /\.jsx?$/.test(n))) {
    const name = f.replace(/\.jsx?$/, "");
    const declared = all.includes(`"name" "${name}"`) || new RegExp(`islands:[^\\n]*\\b${name}\\b`).test(all) || all.includes(`"${name}"`);
    assert.ok(declared, `assets/js/islands/${f} is never declared (partial "island.html" … "name" "${name}")`);
  }
});

test("the site bundle imports every top-level script", () => {
  const site = read("assets/js/site.js");
  for (const f of fs.readdirSync(path.join(root, "assets/js")).filter((n) => /\.m?js$/.test(n) && n !== "site.js")) {
    assert.ok(site.includes(`'./${f}'`) || site.includes(`"./${f}"`), `assets/js/${f} is not imported by assets/js/site.js`);
  }
});

test("every per-island stylesheet is named after an island entry (it loads only with that island)", () => {
  assert.match(read("layouts/partials/head.html"), /templates\.Defer/);
  assert.match(read("layouts/partials/island-styles.html"), /css\/islands\/%s\.css/);
  const islands = new Set();
  const walk = (d, rel = "") => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    if (e.isDirectory()) {
      if (e.name !== "lib") walk(`${d}/${e.name}`, `${rel}${e.name}/`); return;
    }
    if (/\.jsx?$/.test(e.name)) islands.add(rel + e.name.replace(/\.jsx?$/, ""));
  });
  walk("assets/js/islands");
  for (const f of fs.readdirSync(path.join(root, "assets/css/islands")).filter((n) => n.endsWith(".css"))) {
    assert.ok(islands.has(f.slice(0, -4)), `assets/css/islands/${f} names no island (site-wide island styles go in css/islands/global/)`);
  }
});
