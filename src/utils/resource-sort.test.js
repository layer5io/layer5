const test = require("node:test");
const assert = require("node:assert/strict");
const { sortResources, paginateResources } = require("./resource-sort");

const node = (id, dateForSort, title) => ({
  id,
  fields: { dateForSort },
  frontmatter: { title },
});

const mixed = [
  node("b", "2024-02-01T00:00:00.000Z"),
  node("missing", undefined),
  node("c", "2025-03-01T00:00:00.000Z"),
  node("invalid", "not-a-date"),
  node("a", "2023-01-01T00:00:00.000Z"),
];

const ids = (list) => list.map((n) => n.id);

test("recent sorts newest first", () => {
  assert.deepEqual(ids(sortResources(mixed, "recent")).slice(0, 3), [
    "c",
    "b",
    "a",
  ]);
});

test("oldest sorts oldest first", () => {
  assert.deepEqual(ids(sortResources(mixed, "oldest")).slice(0, 3), [
    "a",
    "b",
    "c",
  ]);
});

test("missing or invalid dates are always last", () => {
  for (const option of ["recent", "oldest"]) {
    const tail = ids(sortResources(mixed, option)).slice(3);
    assert.deepEqual(tail.sort(), ["invalid", "missing"]);
  }
});

test("relevance keeps the incoming order", () => {
  assert.deepEqual(ids(sortResources(mixed, "relevance")), ids(mixed));
});

test("sorting does not mutate the input", () => {
  const before = ids(mixed);
  sortResources(mixed, "recent");
  assert.deepEqual(ids(mixed), before);
});

test("epoch fallback dates are treated as missing", () => {
  const list = [
    node("epoch", "1970-01-01T00:00:00.000Z"),
    node("real", "2024-01-01T00:00:00.000Z"),
  ];
  assert.deepEqual(ids(sortResources(list, "oldest")), ["real", "epoch"]);
});

const titled = [
  node("m", "2024-01-01T00:00:00.000Z", "Meshery"),
  node("untitled", "2024-01-02T00:00:00.000Z", undefined),
  node("k", "2024-01-03T00:00:00.000Z", "Kanvas"),
  node("z", "2024-01-04T00:00:00.000Z", "Zero trust"),
];

test("az sorts by title ascending", () => {
  assert.deepEqual(ids(sortResources(titled, "az")), [
    "untitled",
    "k",
    "m",
    "z",
  ]);
});

test("za sorts by title descending", () => {
  assert.deepEqual(ids(sortResources(titled, "za")), [
    "z",
    "m",
    "k",
    "untitled",
  ]);
});

const items = [1, 2, 3, 4, 5, 6, 7];

test("pagination returns the right slice for each page", () => {
  assert.deepEqual(paginateResources(items, 1, 3), [1, 2, 3]);
  assert.deepEqual(paginateResources(items, 2, 3), [4, 5, 6]);
  assert.deepEqual(paginateResources(items, 3, 3), [7]);
});

test("pagination returns everything when postsPerPage is 0", () => {
  assert.deepEqual(paginateResources(items, 1, 0), items);
});
