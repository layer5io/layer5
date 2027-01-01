// Live data widgets (island "data-widget") and the /pricing/ island: pure helpers, endpoints and build-time fallbacks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { countAt, formatCount, easeOutExpo } from "../../assets/js/islands/lib/data-count.js";
import { catalogURL, toDesign } from "../../assets/js/islands/lib/data-catalog.js";
import { getJSON } from "../../assets/js/islands/lib/data-fetch.js";
import { money, planPrice, sliderPrice, addonTotals, sliderModel, optionDesc, disclaimer } from "../../assets/js/islands/lib/pricing-calc.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

test("formatCount groups thousands like CountUp separator \",\"", () => {
  assert.equal(formatCount(161614, ","), "161,614");
  assert.equal(formatCount(10000, ",", "+"), "10,000+");
  assert.equal(formatCount(2, "", " modes"), "2 modes");
  assert.equal(formatCount(1499.6, ","), "1,500");
  assert.equal(formatCount(0, ","), "0");
});

test("countAt: starts at from, ends exactly at to, never overshoots", () => {
  for (const [from, to, d] of [[0, 9, 3000], [0, 161614, 5000], [161000, 161614, 6000]]) {
    assert.equal(countAt(0, from, to, d), from);
    assert.equal(countAt(d, from, to, d), to);
    assert.equal(countAt(d + 50, from, to, d), to);
    let prev = from;
    for (let t = 0; t <= d; t += d / 50) {
      const v = countAt(t, from, to, d);
      assert.ok(v >= prev - 1e-9 && v <= to, `monotonic within [${from}, ${to}] at ${t}`);
      prev = v;
    }
  }
});

test("countAt: countUp.js smart easing (linear to end-333 in the first half, eased after)", () => {
  assert.equal(countAt(1250, 0, 161614, 5000), (161614 - 333) / 2);
  assert.equal(countAt(2500, 0, 161614, 5000), 161614 - 333);
  assert.ok(countAt(3750, 0, 161614, 5000) > 161614 - 333);
  assert.equal(countAt(1500, 0, 9, 3000), easeOutExpo(1500, 0, 9, 3000));
  assert.equal(countAt(0, 0, 0, 0), 0);
});

test("catalogURL sends the same query as CatalogGrid.js", () => {
  assert.equal(catalogURL("https://cloud.layer5.io/api/catalog/content/pattern", "aws-ec2-controller", 5),
    "https://cloud.layer5.io/api/catalog/content/pattern?technology=aws-ec2-controller&page=0&pagesize=5&search=&order=&metrics=true");
  assert.match(catalogURL("x", "Azure Kubernetes Service", 10), /technology=Azure%20Kubernetes%20Service&page=0&pagesize=10&/);
});

test("toDesign maps an API pattern to card fields", () => {
  assert.deepEqual(toDesign({ id: "a", name: "N", catalogData: { contentClass: "official", type: "deployment" },
    downloadCount: 1, cloneCount: 2, viewCount: 3, deploymentCount: 4, shareCount: 5 }),
  { id: "a", name: "N", class: "official", type: "deployment", d: 1, c: 2, v: 3, p: 4, s: 5 });
  assert.deepEqual(toDesign({}), { id: "", name: "", class: "", type: "", d: 0, c: 0, v: 0, p: 0, s: 0 });
});

test("getJSON resolves null (never throws) on network errors, HTTP errors and timeouts", async () => {
  const orig = globalThis.fetch;
  try {
    globalThis.fetch = async () => {
      throw new TypeError("Failed to fetch");
    };
    assert.equal(await getJSON("https://example.test/a"), null);
    globalThis.fetch = async () => ({ ok: false, json: async () => ({}) });
    assert.equal(await getJSON("https://example.test/b"), null);
    globalThis.fetch = (url, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
    assert.equal(await getJSON("https://example.test/c", 20), null);
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1; return { ok: true, json: async () => ({ totalRuns: 7 }) };
    };
    const [x, y] = await Promise.all([getJSON("https://example.test/d"), getJSON("https://example.test/d")]);
    assert.deepEqual([x, y, calls], [{ totalRuns: 7 }, { totalRuns: 7 }, 1]);
    assert.equal(await getJSON(""), null);
  } finally {
    globalThis.fetch = orig;
  }
});

test("endpoints live in hugo.yaml params.cloud and fallbacks in data/", () => {
  const cfg = read("hugo.yaml");
  for (const k of ["performance_total", "catalog_designs", "catalog_design_url"]) assert.match(cfg, new RegExp(`^\\s+${k}: "https://cloud\\.layer5\\.io/`, "m"));
  assert.match(read("data/cloud/live.yaml"), /^performance_total: \d+$/m);
  const cat = read("data/integrations/catalog.yaml");
  assert.match(cat, /fetched \d{4}-\d{2}-\d{2}/);
  assert.match(cat, /^"aws-ec2-controller":\n {2}total: \d+\n {2}designs:\n {4}- \{ id: "/m);
  for (const f of ["layouts/partials/sections/meshery/features-col.html", "layouts/partials/sections/meshery/how-meshery-works-specs.html",
    "layouts/partials/sections/projects/nighthawk.html", "layouts/partials/sections/integrations/catalog-grid.html"]) {
    const src = read(f);
    assert.match(src, /partial "island\.html" \(dict "page" [.$a-z]+ "name" "data-widget"\)/, f);
    assert.match(src, /site\.Params\.cloud|\$cloud/, f);
    assert.doesNotMatch(src, /cloud\.layer5\.io\/api/, `${f}: endpoint must come from params.cloud`);
  }
});

const cur = (code) => ({ USD: { code: "USD", symbol: "$", rate: 1 }, EUR: { code: "EUR", symbol: "€", rate: 0.86 }, INR: { code: "INR", symbol: "₹", rate: 88.32 } })[code];

test("currency formatting matches src/utils/currencies.js", () => {
  assert.equal(money(64, cur("USD")), "$64.00");
  assert.equal(money(270, cur("EUR")), "€232.20");
  assert.equal(money(16, cur("INR")), "₹1,413.12");
  assert.equal(planPrice(16, cur("USD")), "16");
  assert.equal(planPrice(164, cur("EUR")), "141.04");
  assert.equal(planPrice(16, cur("INR")), "1413.12");
  assert.equal(planPrice(0, cur("EUR")), "0");
  assert.equal(sliderPrice(64, cur("USD")), "$64");
  assert.equal(sliderPrice(1.275 * 100, cur("USD")), "$127.50");
  assert.equal(sliderPrice(1.275 * 200, cur("USD")), "$255");
  assert.equal(sliderPrice(1.08, cur("EUR")), "€0.93");
  assert.equal(sliderPrice(2 * 1.08, cur("EUR")), "€1.86");
});

test("add-ons totals match the live calculator", () => {
  const yaml = read("data/pricing/addons.yaml");
  assert.match(yaml, /id: academy[\s\S]*id: meshery-server[\s\S]*id: team-seats/);
  const data = {
    enterprise: { monthly: 44, yearly: 449 },
    addons: [
      { id: "academy", name: "Academy", sub_addons: [
        { id: "academy-theory", name: "Theoretical Learning", unit_singular: "learner", pricing: [{ learners: 250, monthly: 1.08, yearly: 10.81 }, { learners: 500, monthly: 0.68, yearly: 6.74 }],
          plan_links: [{ learners: 250, cadence: "monthly", url: "T250m" }] },
        { id: "academy-practical", name: "Practical Learning", unit_singular: "learner", pricing: [{ learners: 250, monthly: 1.08, yearly: 10.81 }, { learners: 500, monthly: 0.68, yearly: 6.74 }],
          plan_links: [{ learners: 500, cadence: "yearly", url: "P500y" }] }] },
      { id: "team-seats", name: "Dedicated WebRTC", unit_label: "Collaborators", monthly: 1.5, yearly: 15.3,
        pricing: [{ units: 1, monthly: 2, yearly: 1.7 }, { units: 100, monthly: 1.5, yearly: 1.275 }] },
    ],
  };
  // Live, EUR monthly, Academy 250: Theoretical €232.20 + Enterprise €37.84 = €270.04
  let t = addonTotals(data, { addon: "academy", idx: 0, practical: false, users: 1, yearly: false });
  assert.equal(money(t.lines[0].usd, cur("EUR")), "€232.20");
  assert.equal(money(t.enterprise, cur("EUR")), "€37.84");
  assert.equal(money(t.total, cur("EUR")), "€270.04");
  assert.equal(t.link, "T250m");
  // + Practical: €502.24
  t = addonTotals(data, { addon: "academy", idx: 0, practical: true, users: 1, yearly: false });
  assert.equal(money(t.total, cur("EUR")), "€502.24");
  assert.equal(t.lines[1].label, "Practical Learning × 250");
  assert.equal(addonTotals(data, { addon: "academy", idx: 1, practical: true, users: 1, yearly: true }).link, "P500y");
  // WebRTC × 100, 3 users: €129.00 + €113.52 = €242.52
  t = addonTotals(data, { addon: "team-seats", idx: 1, practical: false, users: 3, yearly: false });
  assert.deepEqual([t.lines[0].label, money(t.lines[0].usd, cur("EUR")), money(t.enterprise, cur("EUR")), money(t.total, cur("EUR")), t.link],
    ["Dedicated WebRTC × 100", "€129.00", "€113.52", "€242.52", "#"]);
  // empty / invalid users count as 1
  assert.equal(addonTotals(data, { addon: "team-seats", idx: 0, users: Number.NaN, yearly: false }).enterprise, 44);
  assert.equal(addonTotals(data, { addon: null }), null);

  const m = sliderModel(data.addons[0], { practical: true, yearly: false }, cur("EUR"));
  assert.deepEqual(m.marks[0], { top: "250", sub: ["€1.86", "learner/month"] });
  assert.equal(m.tip(0), "250 learners - €464.40/month");
  const w = sliderModel(data.addons[1], { yearly: false }, cur("EUR"));
  assert.deepEqual(w.marks.map((x) => x.sub[0]), ["€1.72", "€129"]);
  assert.equal(w.tip(1), "100 Collaborator - €129.00/month");
  assert.equal(optionDesc(data.addons[1], false, cur("EUR")), "€1.29 per Collaborator/month");
  assert.match(disclaimer(true), /^\*Prices shown are annual subscription costs\. Monthly subscriptions/);
});
