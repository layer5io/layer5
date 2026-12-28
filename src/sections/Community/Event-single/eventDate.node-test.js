/* eslint-env node */

const test = require("node:test");
const assert = require("node:assert/strict");
const { getEventCutoff, isEventPassed } = require("./eventDate");

test("date-only event stays active before and throughout the UTC event day", () => {
  assert.equal(isEventPassed("2026-06-18", "2026-06-17T23:59:59.999Z"), false);
  assert.equal(isEventPassed("2026-06-18", "2026-06-18T00:00:00.000Z"), false);
  assert.equal(isEventPassed("2026-06-18", "2026-06-18T00:00:01.000Z"), false);
  assert.equal(isEventPassed("2026-06-18", "2026-06-17T18:00:01-06:00"), false);
  assert.equal(isEventPassed("2026-06-18", "2026-06-18T18:00:00.000Z"), false);
  assert.equal(isEventPassed("2026-06-18", "2026-06-18T23:59:59.999Z"), false);
});

test("date-only event passes at the next UTC midnight boundary", () => {
  assert.equal(isEventPassed("2026-06-18", "2026-06-19T00:00:00.000Z"), true);
  assert.equal(isEventPassed("2026-06-18", "2026-06-19T00:00:01.000Z"), true);
  assert.equal(isEventPassed("2026-12-31", "2026-12-31T23:59:59.999Z"), false);
  assert.equal(isEventPassed("2026-12-31", "2027-01-01T00:00:00.000Z"), true);
});

test("Gatsby GraphQL midnight UTC ISO date strings also stay active through end of UTC day", () => {
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.000Z", "2026-06-18T23:59:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.000Z", "2026-06-19T00:00:00.000Z"),
    true,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.000000Z", "2026-06-18T23:59:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.000000Z", "2026-06-19T00:00:00.000Z"),
    true,
  );
  assert.equal(
    isEventPassed(new Date("2026-06-18"), "2026-06-18T23:59:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed(new Date("2026-06-18"), "2026-06-19T00:00:00.000Z"),
    true,
  );
  assert.equal(
    isEventPassed(" 2022-09-22 ", "2022-09-22T23:59:59.999Z"),
    false,
  );
  assert.equal(isEventPassed(" 2022-09-22 ", "2022-09-23T00:00:00.000Z"), true);
});

test("explicit non-midnight timestamps stay exact on both sides of the boundary", () => {
  assert.equal(
    isEventPassed("2026-06-18T15:30:00Z", "2026-06-18T15:29:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed("2026-06-18T15:30:00Z", "2026-06-18T15:30:00.000Z"),
    true,
  );
  assert.equal(
    isEventPassed("2026-06-18T15:30:00Z", "2026-06-18T15:30:01.000Z"),
    true,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00-05:00", "2026-06-18T04:59:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00-05:00", "2026-06-18T05:00:00.000Z"),
    true,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.001Z", "2026-06-18T00:00:00.000Z"),
    false,
  );
  assert.equal(
    isEventPassed("2026-06-18T00:00:00.001Z", "2026-06-18T00:00:00.001Z"),
    true,
  );
  assert.equal(
    isEventPassed(new Date("2026-06-18T15:30:00Z"), "2026-06-18T15:29:59.999Z"),
    false,
  );
  assert.equal(
    isEventPassed(new Date("2026-06-18T15:30:00Z"), "2026-06-18T15:30:00.000Z"),
    true,
  );
});

test("missing or invalid dates return null cutoff and do not throw", () => {
  assert.equal(getEventCutoff(""), null);
  assert.equal(getEventCutoff(undefined), null);
  assert.equal(getEventCutoff("not-a-date"), null);
  assert.equal(getEventCutoff("2026-02-30"), null);
  assert.equal(isEventPassed("not-a-date", "2026-06-18T12:00:00Z"), false);
  assert.equal(isEventPassed("2026-06-18", "invalid-now"), false);
});
