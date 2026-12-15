// Phase 4 · Sistent hand-written pages: the sistent/pages island helpers, the page data and the content wiring.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokenize, matchesQuery, copyText } from "../../assets/js/islands/lib/sistent-pages.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("tokenize lower-cases and splits like js-search SimpleTokenizer", () => {
  assert.deepEqual(tokenize("Date Picker"), ["date", "picker"]);
  assert.deepEqual(tokenize("Click-Away Listener"), ["click-away", "listener"]);
  assert.deepEqual(tokenize("  "), []);
});

test("matchesQuery: every query token must prefix a name token (live js-search PrefixIndexStrategy)", () => {
  assert.equal(matchesQuery("Button Group", ""), true);
  assert.equal(matchesQuery("Button Group", "gro"), true);
  assert.equal(matchesQuery("Button Group", "BUT gr"), true);
  assert.equal(matchesQuery("Button Group", "utton"), false, "infix is not a prefix");
  assert.equal(matchesQuery("Button Group", "button modal"), false, "all tokens must match");
});

test("copyText uses the Clipboard API, else the textarea fallback, and rejects when both fail", async () => {
  let written = null;
  await copyText("a", {}, { clipboard: { writeText: async (s) => {
    written = s;
  } } });
  assert.equal(written, "a");

  const doc = {
    body: { appendChild() {}, removeChild() {} },
    createElement: () => ({ style: {}, setAttribute() {}, select() {}, setSelectionRange() {} }),
    execCommand: () => false,
  };
  await assert.rejects(copyText("b", doc, {}), /rejected/);
  doc.execCommand = () => true;
  await copyText("b", doc, {});
});

test("every table marker in the identity code pages has data", () => {
  const color = read("data/sistent/pages/color.yaml");
  for (const m of read("content/projects/sistent/identity/color/code/index.md").matchAll(/<!-- sp-table:([a-z_]+) -->/g)) {
    assert.match(color, new RegExp(`^${m[1]}:`, "m"), `color.yaml has ${m[1]}`);
  }
  assert.match(read("content/projects/sistent/identity/spacing/code/index.md"), /<!-- sp-table:tokens -->/);
  const typo = read("content/projects/sistent/identity/typography/code/index.md");
  assert.match(typo, /<!-- sp-table:primitive -->/);
  assert.match(typo, /<!-- sp-table:semantic -->/);
});

test("every sistent-demo name on the hand-written pages is exported by a pages-*.jsx demo module registered in docs.jsx", () => {
  const docs = read("assets/js/islands/sistent/docs.jsx");
  const demoDir = "assets/js/islands/sistent/demos";
  const exported = new Set();
  for (const f of fs.readdirSync(path.join(root, demoDir)).filter((f) => f.startsWith("pages-"))) {
    assert.ok(docs.includes(`"./demos/${f}"`), `docs.jsx registers ${f}`);
    for (const m of read(`${demoDir}/${f}`).matchAll(/^export const (\w+)/gm)) exported.add(m[1]);
  }
  const dirs = ["getting-started", "identity"];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = dirs.flatMap((d) => walk(path.join(root, "content/projects/sistent", d))).filter((f) => f.endsWith(".md"));
  let n = 0;
  for (const f of files) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/\{\{< sistent-demo name="(\w+)"/g)) {
      n++;
      assert.ok(exported.has(m[1]), `${path.relative(root, f)}: demo ${m[1]} is exported`);
    }
  }
  assert.ok(n >= 15, `found ${n} demos`);
});

test("layouts use hugo.Data instead of deprecated site.Data / .Site.Data", () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(root, "layouts")).filter((p) => p.endsWith(".html"))) {
    const src = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(src, /(?:^|[^$\w])(?:\.Site|site)\.Data\b/m, `${path.relative(root, f)} uses deprecated site.Data/.Site.Data; use hugo.Data`);
  }
});
