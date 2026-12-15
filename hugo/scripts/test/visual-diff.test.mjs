// Phase 5: visual regression helpers (scripts/visual-diff.mjs). The browser part runs only in the on-demand workflow.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseUrlList, parseApprovals, approvalFor, slug, decodePng, encodePng, diffImages, alignBands, verdict, summaryMarkdown, renderReport, DEFAULT_MASK,
} from "../visual-diff.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const img = (width, height, rgba) => {
  const data = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set(typeof rgba === "function" ? rgba(i % width, Math.floor(i / width)) : rgba, i * 4);
  return { width, height, data };
};

test("parseUrlList reads paths, per-URL thresholds and mask selectors", () => {
  const list = parseUrlList("# comment\n/\n/pricing/ threshold=0.1\n\n/community/calendar/ mask=#calendar, .fc-toolbar\n/x/ threshold=0.2 mask=.a\n");
  assert.deepEqual(list, [
    { path: "/" },
    { path: "/pricing/", threshold: 0.1 },
    { path: "/community/calendar/", mask: "#calendar, .fc-toolbar" },
    { path: "/x/", threshold: 0.2, mask: ".a" },
  ]);
  assert.throws(() => parseUrlList("pricing/"), /root-relative/);
});

test("the committed URL list has 50 unique root-relative paths", () => {
  const list = parseUrlList(read("scripts/visual-diff.urls"));
  assert.equal(list.length, 50);
  assert.equal(new Set(list.map((u) => u.path)).size, 50);
  for (const u of list) assert.match(u.path, /^\/([\w.-]+\/)*$/, u.path);
});

test("parseApprovals reads the YAML subset and approvalFor honors variants", () => {
  const a = parseApprovals(`# header
/pricing/:
  approved_by: "Jane Doe (@jdoe)"   # trailing comment
  date: 2026-12-05
  variants: [375-dark, 1280-dark]
"/":
  approved_by: 'Lee'
  note: Banner art differs
/pending/:
  note: no approver yet
`);
  assert.equal(a["/pricing/"].approved_by, "Jane Doe (@jdoe)");
  assert.deepEqual(a["/pricing/"].variants, ["375-dark", "1280-dark"]);
  assert.equal(a["/"].note, "Banner art differs");
  assert.equal(approvalFor(a, "/pricing/", "375-dark").date, "2026-12-05");
  assert.equal(approvalFor(a, "/pricing/", "375-light"), null);
  assert.equal(approvalFor(a, "/", "1280-light").approved_by, "Lee");
  assert.equal(approvalFor(a, "/pending/", "1280-light"), null);
  assert.equal(approvalFor(a, "/nope/", "1280-light"), null);
  assert.throws(() => parseApprovals("  orphan: 1"), /cannot parse/);
  // The committed approvals file parses.
  parseApprovals(read("scripts/visual-diff.approvals.yaml"));
});

test("slug names screenshot files", () => {
  assert.equal(slug("/"), "home");
  assert.equal(slug("/projects/sistent/components/button/"), "projects_sistent_components_button");
});

test("encodePng and decodePng round-trip RGBA pixels", () => {
  const a = img(7, 5, (x, y) => [x * 30, y * 50, (x + y) * 10, x === 3 ? 128 : 255]);
  const back = decodePng(encodePng(a));
  assert.equal(back.width, 7);
  assert.equal(back.height, 5);
  assert.deepEqual([...back.data], [...a.data]);
});

test("diffImages scores identical, shifted, different and differently sized images", () => {
  const white = img(10, 10, [255, 255, 255, 255]);
  assert.equal(diffImages(white, img(10, 10, [255, 255, 255, 255])).score, 0);
  // Near-identical color stays under the tolerance.
  assert.equal(diffImages(white, img(10, 10, [250, 250, 250, 255])).score, 0);
  // A 1 px shift of a thin line is tolerated.
  const line = (off) => img(10, 10, (x) => (x === 4 + off ? [0, 0, 0, 255] : [255, 255, 255, 255]));
  assert.equal(diffImages(line(0), line(1)).score, 0);
  // A black half: 5 of 10 columns differ, minus the edge column that the 1 px shift tolerance accepts.
  const half = img(10, 10, (x) => (x < 5 ? [0, 0, 0, 255] : [255, 255, 255, 255]));
  assert.equal(diffImages(white, half).score, 0.4);
  // Extra height counts as different: 10×10 vs 10×20 → half of the union differs.
  const tall = diffImages(white, img(10, 20, [255, 255, 255, 255]));
  assert.equal(tall.score, 0.5);
  assert.equal(tall.image.height, 20);
  assert.deepEqual([...tall.image.data.subarray(15 * 40, 15 * 40 + 4)], [255, 165, 0, 255]);
});

test("band alignment: content pushed down by an inserted block only counts the inserted rows", () => {
  // A 200-row page of distinct stripes; b inserts 20 black rows at y = 60 and is otherwise the same, pushed down.
  const stripe = (y) => [(y * 37) % 256, (y * 91) % 256, (y * 53) % 256, 255];
  const a = img(32, 200, (x, y) => stripe(y));
  const b = img(32, 220, (x, y) => (y < 60 ? stripe(y) : y < 80 ? [0, 0, 0, 255] : stripe(y - 20)));
  const offsets = alignBands(a, b, { band: 64 });
  assert.equal(offsets[0], 0);
  assert.ok(offsets.slice(1).every((o) => o === 20), String(offsets));
  const aligned = diffImages(a, b);
  const raw = diffImages(a, b, { align: false });
  assert.ok(aligned.score < 0.15, `aligned ${aligned.score}`);
  assert.ok(raw.score > 0.6, `raw ${raw.score}`);
});

test("verdict: under threshold passes, over it needs an approval", () => {
  assert.equal(verdict(0.01, 0.05, null), "pass");
  assert.equal(verdict(0.2, 0.05, null), "fail");
  assert.equal(verdict(0.2, 0.05, { approved_by: "x" }), "approved");
});

test("report and summary list the worst pages first with the approver", () => {
  const results = [
    { url: "/a/", variant: "375-light", score: 0.01, threshold: 0.05, verdict: "pass", images: { live: "img/a-l.png", hugo: "img/a-h.png", diff: "img/a-d.png" } },
    { url: "/b/", variant: "1280-dark", score: 0.4, threshold: 0.05, verdict: "approved", approval: { approved_by: "Jane <j>" }, images: { live: "l", hugo: "h", diff: "d" } },
    { url: "/c/", variant: "1280-light", error: "timeout", verdict: "error", threshold: 0.05 },
  ];
  const md = summaryMarkdown(results);
  assert.match(md, /1 pass\*\*, 1 approved/);
  assert.ok(md.indexOf("/c/") < md.indexOf("/b/") && md.indexOf("/b/") < md.indexOf("/a/"));
  const html = renderReport(results, { live: "https://layer5.io", threshold: 0.05, generated: "now" });
  assert.match(html, /Jane &lt;j&gt;/);
  assert.match(html, /<img loading="lazy" src="img\/a-l.png"/);
  assert.match(html, /40\.00%/);
});

test("the default mask covers dynamic widgets on both sites", () => {
  for (const s of ["video", ".fc", "[data-island=\"countdown\"]", "[data-count]", ".slick-slider", "[data-island$=\"carousel\"]"]) {
    assert.ok(DEFAULT_MASK.includes(s), s);
  }
});

test("the visual-diff workflow runs on demand only and uploads the report", () => {
  const wf = read("../.github/workflows/hugo-visual-diff.yml");
  assert.match(wf, /on:\s*\n\s*workflow_dispatch:/);
  assert.doesNotMatch(wf, /\n\s*(pull_request|push|schedule):/);
  assert.match(wf, /scripts\/visual-diff\.mjs/);
  assert.match(wf, /actions\/upload-artifact/);
});
