// Media and motion islands (P4 · A2): pure helpers in assets/js/islands/lib/media.js, the {{< video >}} shortcode,
// the converter's YouTube iframe → shortcode rule, the terminal frame data and the island hooks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { embedUrl, largestSrc, wrapIndex, formatCountdown, quizResult, totalFrames, framedLines, scrollFrame } from "../../assets/js/islands/lib/media.js";
import { convertFile } from "../migrate-mdx.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const body = (mdx) => convertFile(`---\ntitle: x\n---\n\n${mdx}\n`, { file: "blog/x/index.mdx", slug: "x" }).output.split("\n---\n\n")[1].trim();

test("video: embed URL is youtube-nocookie with autoplay and an optional start", () => {
  assert.equal(embedUrl("qaoYRP3oLok"), "https://www.youtube-nocookie.com/embed/qaoYRP3oLok?autoplay=1&rel=0&modestbranding=1");
  assert.match(embedUrl("qaoYRP3oLok", "42"), /&start=42$/);
});

test("converter: YouTube iframes become {{< video >}} with their size and placement attributes", () => {
  assert.equal(
    body("<iframe width=\"560\" height=\"315\" src=\"https://www.youtube.com/embed/dGMGUocTvOk?si=x\" title=\"YouTube video player\" frameborder=\"0\" allow=\"autoplay\" allowFullScreen=\"true\"></iframe>"),
    "{{< video id=\"dGMGUocTvOk\" width=\"560\" height=\"315\" title=\"YouTube video player\" >}}");
  assert.equal(
    body("<iframe className=\"iframe\" style={{ minHeight: \"315px\" }} src=\"https://www.youtube.com/embed/T1Kwh3SRAXQ?start=30\" />"),
    "{{< video id=\"T1Kwh3SRAXQ\" start=\"30\" class=\"iframe\" style=\"min-height: 315px\" >}}");
  // multi-line tag with a separate closing tag; duplicate attributes keep the first value
  assert.equal(body("<iframe\n  width=\"460\"\n  width=\"999\"\n  src=\"https://www.youtube.com/embed/mU8qHUGYsk8\"\n></iframe>"), "{{< video id=\"mU8qHUGYsk8\" width=\"460\" >}}");
  // other iframes are left alone, and the output converts to itself
  assert.match(body("<iframe src=\"https://docs.google.com/forms/x\" width=\"100%\"></iframe>"), /^<iframe src="https:\/\/docs.google.com/);
  const once = body("<iframe src=\"https://www.youtube.com/embed/dGMGUocTvOk\" title=\"A\"></iframe>");
  assert.equal(body(once), once);
});

test("converted content keeps no YouTube iframe and every {{< video >}} has a local thumbnail", () => {
  const ids = new Set();
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    if (!/\.mdx?$/.test(e.name)) return;
    const s = fs.readFileSync(p, "utf8");
    assert.doesNotMatch(s, /<iframe[^>]+youtube(?:-nocookie)?\.com\/embed\//, p);
    for (const m of s.matchAll(/\{\{< video id="([\w-]{11})"/g)) ids.add(m[1]);
  });
  walk(path.join(root, "content"));
  assert.ok(ids.size > 20);
  ids.forEach((id) => assert.ok(fs.existsSync(path.join(root, "assets/images/video", `${id}.jpg`)), `thumbnail for ${id}`));
});

test("video shortcode: srcdoc facade with local thumbnail, nocookie player, iframe title", () => {
  const s = read("layouts/shortcodes/video.html");
  assert.match(s, /srcdoc="\{\{ \$doc \}\}"/);
  assert.match(s, /youtube-nocookie\.com\/embed/);
  assert.match(s, /title="\{\{ \$title \}\}"/);
  assert.match(s, /images\/video\/%s\.jpg/);
  assert.doesNotMatch(s, /i\.ytimg\.com\/vi\/[^<]*\.jpg" /, "no external thumbnail URL in markup");
});

test("lightbox: largest srcset candidate and wrapping gallery index", () => {
  assert.equal(largestSrc("a.webp 480w, b.webp 1200w, c.webp 960w"), "b.webp");
  assert.equal(largestSrc("a.png 1x, b.png 2x"), "b.png");
  assert.equal(largestSrc(""), null);
  assert.equal(wrapIndex(0, -1, 4), 3);
  assert.equal(wrapIndex(3, 1, 4), 0);
  assert.equal(wrapIndex(-1, 0, 4), 3);
  assert.equal(wrapIndex(2, 1, 0), 0);
});

test("countdown: DD:HH:MM:SS by default, m:ss for the quiz timer, never negative", () => {
  assert.equal(formatCountdown(180000, "ms"), "3:00");
  assert.equal(formatCountdown(65000, "ms"), "1:05");
  assert.equal(formatCountdown(500, "ms"), "0:01");
  assert.equal(formatCountdown(-3000, "ms"), "0:00");
  assert.equal(formatCountdown(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), "02:03:04:05");
  assert.equal(formatCountdown(-1), "00:00:00:00");
});

test("quiz: score, correct, incorrect (unanswered count as incorrect), total", () => {
  const qs = [{ correct: 1 }, { correct: 0 }, { correct: 2 }, { correct: 3 }];
  assert.deepEqual(quizResult(qs, { 0: 1, 1: 2, 2: 2 }), { total: 4, correct: 2, incorrect: 2, score: 50 });
  assert.deepEqual(quizResult(qs, {}), { total: 4, correct: 0, incorrect: 4, score: 0 });
  assert.equal(quizResult([], {}).score, 0);
});

test("animated terminal: frames match Gatsby FramedTerminal", () => {
  const lines = [
    { frames: 1, code: ["» Building .", "» Building . ."] },
    { frames: 0, color: "gray", code: "Creating image", indent: 1 },
    { frames: 2, code: "done" },
  ];
  assert.equal(totalFrames(lines), 5);
  assert.deepEqual(framedLines(lines, 0).map((l) => l.code), ["» Building ."]);
  assert.deepEqual(framedLines(lines, 1).map((l) => l.code), ["» Building . ."]);
  assert.deepEqual(framedLines(lines, 2).map((l) => l.code), ["» Building . .", "Creating image"]);
  assert.deepEqual(framedLines(lines, 3).map((l) => l.code), ["» Building . .", "Creating image", "done"]);
  assert.deepEqual(framedLines(lines, 5).map((l) => l.code), ["» Building ."], "loops");
  assert.equal(scrollFrame(lines, 1, 300), 0);
  assert.equal(scrollFrame(lines, 1, 620), 4);
  assert.equal(scrollFrame(lines, 1, 5000), 4, "clamped at the last frame");
});

test("animated terminal data: hero + one terminal per getting-started step", () => {
  const d = JSON.parse(read("data/meshery/getting_started_terminal.json"));
  const steps = (read("data/meshery/getting_started.yaml").match(/^ {2}- name:/gm) || []).length;
  assert.equal(d.steps.length, steps);
  assert.ok(d.hero.loop && d.hero.frameLength > 0);
  [d.hero, ...d.steps].forEach((s) => assert.ok(totalFrames(s.lines) > 0));
});

test("islands are declared next to their hooks", () => {
  const hooks = {
    "layouts/partials/sections/home/banner.html": "video",
    "layouts/partials/sections/home/cloud-native-management.html": "video",
    "layouts/blog/single.html": "lightbox",
    "layouts/partials/shells/article.html": "lightbox",
    "layouts/partials/sections/company/brand/logos.html": "lightbox",
    "layouts/page/solutions-platform-engineering.html": "lightbox",
    "layouts/partials/sections/learn/learn-layer5/chapters.html": "quiz",
    "layouts/page/kanvas.html": "kanvas-feature-scroll",
    "layouts/partials/sections/kanvas/kanvas-modes.html": "lightbox",
    "layouts/partials/sections/home/features.html": "feature-cursors",
    "layouts/partials/sections/meshery/meshery-terminal.html": "animated-terminal",
    "layouts/page/solutions-devrel.html": "inline-quote",
    "layouts/partials/sections/meshery/how-meshery-works.html": "how-meshery-works-diagram",
    "layouts/shortcodes/countdown.html": "countdown",
  };
  for (const [file, name] of Object.entries(hooks)) {
    assert.match(read(file), new RegExp(`partial "island.html" \\(dict "page" [.$\\w]+ "name" "${name}"\\)`), `${file} → ${name}`);
    assert.ok(fs.existsSync(path.join(root, `assets/js/islands/${name}.js`)), name);
  }
});

test("how-meshery-works diagram: every reveal group of the Gatsby diagram carries its feature step", () => {
  const svg = read("assets/images/meshery/how-it-works/how-meshery-works-diagram.svg");
  const steps = [...svg.matchAll(/data-hmw-step="(\d)"/g)].map((m) => +m[1]);
  assert.deepEqual(steps, [2, 3, 2, 3, 5, 4, 4, 6, 7, 8, 8, 4, 5, 4, 6, 7, 8, 2, 3, 2, 8, 3]);
});

test("home banner rotation: an inline script picks the hero before it renders and advances it per visit", () => {
  const banner = read("layouts/partials/sections/home/banner.html");
  const script = /<script>([\s\S]*?)<\/script>/.exec(banner)[1];
  const run = (stored) => {
    const store = new Map(stored === null ? [] : [["banner", stored]]);
    const attrs = {};
    new Function("sessionStorage", "document", script)(
      { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
      { documentElement: { setAttribute: (k, v) => {
        attrs[k] = String(v);
      } } });
    return [attrs["data-home-banner"], store.get("banner")];
  };
  assert.deepEqual(run(null), ["1", "2"]);
  assert.deepEqual(run("2"), ["2", "3"]);
  assert.deepEqual(run("4"), ["4", "1"]);
  assert.deepEqual(run("junk"), ["1", "2"]);
  const alt = read("layouts/partials/sections/home/banners-alt.html");
  [2, 3, 4].forEach((n) => assert.match(alt, new RegExp(`home-rb--${n === 2 ? 2 : "\\{\\{ \\$b\\.n \\}\\}"}`)));
  assert.match(read("content/_index.md"), /styles: \[[^\]]*home-banners/);
});
