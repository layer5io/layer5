// Phase 4 islands: calendar (P4-06), cytoscape (P4-05), meshery-embed (P4-07). Static checks, no Hugo build.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveStyle, layoutOptions, usesTokens, DEFAULT_STYLE } from "../../assets/js/islands/lib/cytoscape-graph.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("cytoscape: asset: values become the published icon URLs, var() values come from the theme", () => {
  const style = [{ selector: "node", style: { "background-image": "asset:nginx.svg", color: "var(--text)", width: 60, label: "nginx" } }];
  const out = resolveStyle(style, { "nginx.svg": "/images/topologies/kanvas-design/nginx.svg" }, (n) => (n === "--text" ? "#000" : ""));
  assert.deepEqual(out, [{ selector: "node", style: { "background-image": "/images/topologies/kanvas-design/nginx.svg", color: "#000", width: 60, label: "nginx" } }]);
  assert.throws(() => resolveStyle(style, {}, () => ""), /no asset nginx\.svg/);
  assert.equal(resolveStyle(undefined, {}, () => "x").length, DEFAULT_STYLE.length);
  assert.equal(usesTokens(style), true);
  assert.equal(usesTokens([{ selector: "edge", style: { width: 1 } }]), false);
});

test("cytoscape: the layout is never animated under prefers-reduced-motion", () => {
  const kanvas = JSON.parse(read("data/topologies/kanvas-design.json")).layout;
  assert.equal(kanvas.animate, true);
  assert.equal(layoutOptions(kanvas, true).animate, false);
  assert.equal(layoutOptions(kanvas, false).animate, true);
  assert.equal(layoutOptions(kanvas, false).name, "cose-bilkent");
  assert.deepEqual(layoutOptions("cose", false), { padding: 24, name: "cose" });
});

test("cytoscape: every asset: icon a topology names exists in assets/images/topologies/<name>/", () => {
  for (const f of fs.readdirSync(path.join(root, "data/topologies"))) {
    const name = f.replace(/\.json$/, "");
    const g = JSON.parse(read(`data/topologies/${f}`));
    for (const { style } of g.style || []) {
      for (const v of Object.values(style)) {
        if (typeof v === "string" && v.startsWith("asset:")) {
          assert.ok(fs.existsSync(path.join(root, "assets/images/topologies", name, v.slice(6))), `${f}: missing ${v}`);
        }
      }
    }
  }
});

test("islands D load no code from a CDN (npm packages only)", () => {
  for (const f of ["calendar.js", "cytoscape.js", "meshery-embed.js", "lib/cytoscape-graph.js", "lib/meshery-embed-cytoscape.js"]) {
    const code = read(`assets/js/islands/${f}`).replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(code, /https?:\/\//, f);
  }
});

test("calendar: the shortcode passes the params.calendar feed config to the island, not content/events", () => {
  const sc = read("layouts/shortcodes/calendar.html");
  assert.match(sc, /site\.Params\.calendar/);
  assert.doesNotMatch(sc, /"Section" "events"/);
  for (const a of ["data-calendar-id", "data-calendar-key", "data-calendar-add"]) assert.match(sc, new RegExp(a));
  const js = read("assets/js/islands/calendar.js");
  for (const p of ["@fullcalendar/core", "@fullcalendar/daygrid", "@fullcalendar/interaction", "@fullcalendar/google-calendar"]) {
    assert.ok(js.includes(`from '${p}'`) || js.includes(`from "${p}"`), `missing import for ${p}`);
  }
  assert.match(js, /showNonCurrentDates: false/);
  assert.match(js, /contentHeight: 700/);
});

test("meshery-embed: every embed a page uses has its script in static/embed-test with the cytoscape import the shortcode rewrites", () => {
  const sc = read("layouts/shortcodes/meshery-embed.html");
  const cdn = /\$cdn := `([^`]+)`/.exec(sc)[1];
  const dir = path.join(root, "../static/embed-test");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const uses = walk(path.join(root, "content")).filter((f) => /\.mdx?$/.test(f))
    .flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/\{\{< meshery-embed embed_id="(embedded-design-[\w-]+)" embed_script_src="([^"]+)" >\}\}/g)].map((m) => ({ f, id: m[1], src: m[2] })));
  assert.ok(uses.length >= 15, `found only ${uses.length} embeds`);
  for (const { f, id, src } of uses) {
    const file = path.join(dir, path.basename(src));
    assert.ok(fs.existsSync(file), `${path.relative(root, f)}: ${src} missing`);
    const js = fs.readFileSync(file, "utf8");
    assert.ok(js.includes(cdn), `${src} does not import ${cdn}`);
    assert.ok(js.includes(`"${id}"`), `${src} does not draw into #${id}`);
  }
});
