const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getNextMemberSelection,
  isCategoryOption,
} = require("./memberSelection");

const active = { label: "Active", value: "active" };
const all = { label: "All Members", value: "all" };
const meshery = { label: "Meshery", value: "meshery" };
const badgesHeader = { label: "BADGES", value: "" };
const statusHeader = { label: "STATUS", value: "" };
const roleHeader = { label: "ROLE", value: "" };

test("category headers are not filter values", () => {
  assert.equal(isCategoryOption(badgesHeader), true);
  assert.equal(isCategoryOption(statusHeader), true);
  assert.equal(isCategoryOption(roleHeader), true);
  assert.equal(isCategoryOption(active), false);
});

test("selecting a category header keeps the current filters", () => {
  assert.deepEqual(
    getNextMemberSelection([active, statusHeader], {
      action: "select-option",
      option: statusHeader,
    }),
    [active],
  );
  assert.deepEqual(
    getNextMemberSelection([active, badgesHeader, roleHeader], {
      action: "select-option",
      option: badgesHeader,
    }),
    [active],
  );
});

test("selecting a status filter replaces the previous status", () => {
  assert.deepEqual(
    getNextMemberSelection([active, meshery, all], {
      action: "select-option",
      option: all,
    }),
    [meshery, all],
  );
  assert.deepEqual(
    getNextMemberSelection([meshery, all, active], {
      action: "select-option",
      option: active,
    }),
    [meshery, active],
  );
});

test("selecting a badge keeps the active status", () => {
  assert.deepEqual(
    getNextMemberSelection([active, meshery], {
      action: "select-option",
      option: meshery,
    }),
    [active, meshery],
  );
});

test("removing and clearing filters pass through without category options", () => {
  assert.deepEqual(
    getNextMemberSelection([active], {
      action: "remove-value",
      removedValue: meshery,
    }),
    [active],
  );
  assert.deepEqual(getNextMemberSelection(undefined, { action: "clear" }), []);
});
