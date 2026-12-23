// Carousel island (assets/js/islands/carousel.js): the pure stop / step / stack math, and the wiring of every carousel
// hook in the templates (each data-carousel root is declared with the carousel island and has slides to run).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stops, nearest, step, swipeStep, stackOffset, ms, easeInOutCubic } from "../../assets/js/islands/lib/carousel-core.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("stops: one per slide until the track end, like react-slick infinite: false", () => {
  // 8 slides of 100px in a 300px viewport (3 per view): max scroll 500 → stops 0..500, 6 dots.
  const t = [0, 100, 200, 300, 400, 500, 600, 700];
  assert.deepEqual(stops(t, 500).map((s) => s.t), [0, 100, 200, 300, 400, 500]);
  assert.equal(stops(t, 500).length, 6);
  // 3.5 per view (books): the last stop is the track end, not a slide start.
  assert.deepEqual(stops([0, 100, 200, 300], 50).map((s) => [s.i, s.t]), [[0, 0], [1, 50]]);
  // Nothing to scroll: a single stop.
  assert.deepEqual(stops([0, 100], 0), [{ i: 0, t: 0 }]);
  // Centered targets that start negative clamp to 0 and merge.
  assert.deepEqual(stops([-50, 50, 150], 200).map((s) => s.t), [0, 50, 150]);
});

test("nearest picks the closest stop to the scroll position", () => {
  const l = stops([0, 100, 200, 300], 300);
  assert.equal(nearest(l, 0), 0);
  assert.equal(nearest(l, 149), 1);
  assert.equal(nearest(l, 151), 2);
  assert.equal(nearest(l, 999), 3);
});

test("step wraps with loop and clamps without", () => {
  assert.equal(step(2, 1, 3, true), 0);
  assert.equal(step(0, -1, 3, true), 2);
  assert.equal(step(2, 1, 3, false), 2);
  assert.equal(step(0, -1, 3, false), 0);
  assert.equal(step(1, 1, 3, false), 2);
});

test("swipeStep detects horizontal swipes and ignores taps, small drags, and vertical scrolls", () => {
  assert.equal(swipeStep(-60, 0), 1);
  assert.equal(swipeStep(-60, 20), 1);
  assert.equal(swipeStep(60, -15), -1);
  assert.equal(swipeStep(0, 0), 0);
  assert.equal(swipeStep(-25, 0), 0);
  assert.equal(swipeStep(20, 5), 0);
  assert.equal(swipeStep(-40, 40), 0);
  assert.equal(swipeStep(-35, -120), 0);
});

test("swap and stack carousels allow vertical touch scrolling while handling horizontal swipes", () => {
  const css = read("assets/css/islands/carousel.css");
  assert.match(css, /\[data-carousel="swap"\][^{]*\{[^}]*touch-action:\s*pan-y/);
  assert.match(css, /\[data-carousel="stack"\][^{]*\{[^}]*touch-action:\s*pan-y/);
});

test("stackOffset: the top card is 0 and the card shown before it goes to the back", () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => stackOffset(i, 0, 4)), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map((i) => stackOffset(i, 1, 4)), [3, 0, 1, 2]); // PopOutCardCarousel: 0 → last
  assert.deepEqual([0, 1, 2, 3].map((i) => stackOffset(i, 3, 4)), [1, 2, 3, 0]);
});

test("ms: only whole milliseconds turn autoplay on", () => {
  assert.equal(ms("2000"), 2000);
  assert.equal(ms(" 1500 "), 1500);
  assert.equal(ms(""), 0);
  assert.equal(ms(null), 0);
  assert.equal(ms("2s"), 0);
});

test("easeInOutCubic: smooth endpoints and midpoint symmetry", () => {
  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);
});

test("every data-carousel root is declared with the carousel island and is configured validly", () => {
  const files = [];
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p);
  });
  walk("layouts");
  const uses = files.filter((f) => /data-carousel="/.test(read(f)));
  assert.ok(uses.length >= 20, `expected the carousel on 20+ templates, found ${uses.length}`);
  const all = files.map(read).join("\n");
  for (const f of uses) {
    const src = read(f);
    for (const m of src.matchAll(/data-carousel="([^"]*)"/g)) assert.ok(["scroll", "swap", "stack"].includes(m[1]), `${f}: mode ${m[1]}`);
    if (/data-carousel="scroll"/.test(src)) assert.match(src, /data-carousel-track/, `${f}: scroll mode needs a [data-carousel-track]`);
    if (/data-carousel="stack"/.test(src)) assert.match(src, /data-carousel-stack="/, `${f}: stack mode needs data-carousel-stack`);
    for (const m of src.matchAll(/data-carousel-autoplay="([^"]*)"/g)) assert.ok(ms(m[1]) > 0, `${f}: autoplay "${m[1]}"`);
    // Declared in the same file, or by the page layout that includes it (partials whose context is not a page).
    const declares = (s) => /partial "island\.html" \(dict "page" [^)]*"name" "carousel"\)/.test(s);
    const name = f.replace(/^layouts\/partials\//, "").replace(/\.html$/, "");
    const includers = files.filter((g) => read(g).includes(`"${name}.html"`) || read(g).includes(`"${name}"`));
    assert.ok(declares(src) || includers.some((g) => declares(read(g))), `${f}: no {{ partial "island.html" (dict … "name" "carousel") }}`);
  }
  assert.match(
    read("layouts/partials/sections/home/partners.html"),
    /data-carousel-media="\(min-width: 1400px\), \(max-width: 767px\)"/,
    "home partners carousel runs on desktop and mobile, unslicked on tablet",
  );
});

test("no Phase 3 stand-in sliders are left (one carousel implementation)", () => {
  for (const f of ["projects", "meshery-operator", "learn-home", "products-academy", "kanvas-design"]) {
    assert.ok(!fs.existsSync(path.join(root, `assets/js/sections/${f}.js`)), `assets/js/sections/${f}.js still exists`);
  }
  for (const f of fs.readdirSync(path.join(root, "assets/js/sections"))) {
    const src = read(`assets/js/sections/${f}`);
    assert.doesNotMatch(src, /data-ig-slider|data-mshr-carousel|data-mshr-tabs|\[data-slider\]|events-upcoming/, `${f} still runs a slider`);
  }
});
