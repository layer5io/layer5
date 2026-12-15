// Homepage integrations-grid island (#8684) and /integrations/?q= query carry-over: static + logic checks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const load = (p) => import(`data:text/javascript,${encodeURIComponent(read(p))}`);
const { searchTitles, toggleCategory, filterIntegrations } = await load("assets/js/islands/lib/integrations-filter.js");

const SAMPLE = Array.from({ length: 20 }, (_, i) => ({
  t: i === 0 ? "Istio Service Mesh" : i === 1 ? "Kubernetes Operator" : i === 2 ? "Istio Gateway" : `Provisioner ${i}`,
  c: i < 15 ? "Provisioning" : "Platform",
  u: `/cloud-native-management/meshery/integrations/item-${i}/`,
  i: `/img/${i}.svg`,
}));

test("toggleCategory: multi-select toggles, All clears, last deselect returns empty set", () => {
  let sel = toggleCategory(new Set(), "Provisioning");
  assert.deepEqual([...sel], ["Provisioning"]);
  sel = toggleCategory(sel, "Platform");
  assert.deepEqual([...sel], ["Provisioning", "Platform"]);
  sel = toggleCategory(sel, "Provisioning");
  assert.deepEqual([...sel], ["Platform"]);
  sel = toggleCategory(sel, "Platform");
  assert.deepEqual([...sel], []);
  sel = toggleCategory(new Set(["Provisioning", "Platform"]), "");
  assert.deepEqual([...sel], []);
});

test("filterIntegrations: filters by category, caps at limit (13), and ranks search by prefix TF-IDF", () => {
  const prov = filterIntegrations(SAMPLE, { selected: new Set(["Provisioning"]), limit: 13 });
  assert.equal(prov.length, 13);
  assert.ok(prov.every((x) => x.c === "Provisioning"));

  const plat = filterIntegrations(SAMPLE, { selected: new Set(["Platform"]), limit: 13 });
  assert.equal(plat.length, 5);

  const hits = filterIntegrations(SAMPLE, { query: "istio", selected: new Set(["Platform"]), limit: 13 });
  assert.deepEqual(hits.map((x) => x.t), ["Istio Service Mesh", "Istio Gateway"]);

  assert.deepEqual(searchTitles(["Istio", "Kubernetes"], "stio"), []);
  assert.deepEqual(filterIntegrations(SAMPLE, { query: "nonexistent-xyz", limit: 13 }), []);
});

test("homepage integrations partial uses accessible button chips and declares the integrations-grid island", () => {
  const tpl = read("layouts/partials/sections/home/integrations.html");
  assert.match(tpl, /partial "island\.html" \(dict "page" \. "name" "integrations-grid"\)/);
  assert.match(tpl, /<button type="button" class="items selected" data-ig-cat="" aria-pressed="true">/);
  assert.match(tpl, /<button type="button" class="items" data-ig-cat="\{\{ \. \}\}" aria-pressed="false">/);
  assert.match(tpl, /data-src="\{\{ \$dataRes\.RelPermalink \}\}"/);
  assert.match(tpl, /data-ig-empty/);
});

test("full integrations page script honors both ?category= and ?q= query parameters", () => {
  const js = read("assets/js/sections/integrations.js");
  assert.match(js, /params\.get\(['"]category['"]\)/);
  assert.match(js, /params\.get\(['"]q['"]\)/);
});

test("homepage integrations island surfaces fetch errors in the notice slot", () => {
  const island = read("assets/js/islands/integrations-grid.js");
  assert.match(island, /Unable to load integrations/);
  assert.match(island, /setAttribute\(['"]role['"], isError \? ['"]alert['"] : ['"]status['"]\)/);
});
