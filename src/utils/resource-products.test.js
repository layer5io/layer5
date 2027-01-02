const test = require("node:test");
const assert = require("node:assert/strict");
const { matchesProduct, countProducts } = require("./resource-products");

test("an event tagged with two products matches either selection or both", () => {
  const products = "Kanvas, Meshery";
  assert.equal(matchesProduct(products, ["Kanvas"]), true);
  assert.equal(matchesProduct(products, ["Meshery"]), true);
  assert.equal(matchesProduct(products, ["Kanvas", "Meshery"]), true);
  assert.equal(matchesProduct(products, ["Docker Extension"]), false);
});

test("product matching uses whole names and tolerates missing metadata", () => {
  assert.equal(matchesProduct("Meshery", ["Meshery"]), true);
  assert.equal(matchesProduct("Meshery Extensions", ["Meshery"]), false);
  assert.equal(matchesProduct(null, ["Meshery"]), false);
});

test("sidebar totals include each resource once per product across groups", () => {
  const counts = countProducts([
    { fieldValue: "Meshery", totalCount: 3 },
    { fieldValue: "Kanvas, Meshery", totalCount: 2 },
    { fieldValue: " Kanvas, ,Kanvas ", totalCount: 1 },
  ]);
  assert.deepEqual(Object.fromEntries(counts), { Meshery: 5, Kanvas: 3 });
});
