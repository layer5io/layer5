import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const eventsScript = readFileSync(new URL('../../assets/js/sections/events.js', import.meta.url), 'utf8');
const singleTemplate = readFileSync(new URL('../../layouts/events/single.html', import.meta.url), 'utf8');

function runEventsScript(elements, nowIso) {
  const fixedNow = Date.parse(nowIso);
  class FakeDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [fixedNow]));
    }
    static now() {
      return fixedNow;
    }
  }
  const document = {
    querySelectorAll(selector) {
      if (selector === '[data-event-until]') return elements;
      return [];
    },
  };
  vm.runInNewContext(eventsScript, { document, Date: FakeDate, Number });
}

test('events/single.html advances date-only UTC midnight cutoffs by one day while keeping explicit timestamps exact', () => {
  assert.match(singleTemplate, /\$isDateOnly := eq \(\.Date\.UTC\.Format "15:04:05"\) "00:00:00"/);
  assert.match(singleTemplate, /\$untilDate := cond \$isDateOnly \(\.Date\.UTC\.AddDate 0 0 1\) \.Date/);
  assert.match(singleTemplate, /\$upcoming := gt \$untilDate now/);
  assert.match(singleTemplate, /\$until := \$untilDate\.UTC\.Format "2006-01-02T15:04:05Z07:00"/);
});

test('events.js keeps date-only event blocks visible on both sides of start-of-day UTC and hides after end of UTC day', () => {
  const mk = (eventUntil) => ({ dataset: { eventUntil }, hidden: false });

  // Hugo emits next UTC midnight for date-only entries (e.g., 2026-06-18 -> 2026-06-19T00:00:00Z).
  const beforeDay = mk('2026-06-19T00:00:00Z');
  runEventsScript([beforeDay], '2026-06-17T23:59:59.999Z');
  assert.equal(beforeDay.hidden, false);

  const justAfterMidnightStart = mk('2026-06-19T00:00:00Z');
  runEventsScript([justAfterMidnightStart], '2026-06-18T00:00:01.000Z');
  assert.equal(justAfterMidnightStart.hidden, false);

  const endOfEventDay = mk('2026-06-19T00:00:00Z');
  runEventsScript([endOfEventDay], '2026-06-18T23:59:59.999Z');
  assert.equal(endOfEventDay.hidden, false);

  const exactEndBoundary = mk('2026-06-19T00:00:00Z');
  runEventsScript([exactEndBoundary], '2026-06-19T00:00:00.000Z');
  assert.equal(exactEndBoundary.hidden, true);

  const afterEndBoundary = mk('2026-06-19T00:00:00Z');
  runEventsScript([afterEndBoundary], '2026-06-19T00:00:01.000Z');
  assert.equal(afterEndBoundary.hidden, true);
});

test('events.js handles bare YYYY-MM-DD attributes, explicit non-midnight timestamps, and invalid dates cleanly', () => {
  const mk = (eventUntil) => ({ dataset: { eventUntil }, hidden: false });

  // Bare YYYY-MM-DD stays visible through the UTC event day and hides at next UTC midnight.
  const bareActive = mk('2026-06-18');
  runEventsScript([bareActive], '2026-06-18T23:59:59.999Z');
  assert.equal(bareActive.hidden, false);

  const barePassed = mk('2026-06-18');
  runEventsScript([barePassed], '2026-06-19T00:00:00.000Z');
  assert.equal(barePassed.hidden, true);

  // Explicit non-midnight timestamps stay exact on both sides.
  const explicitBefore = mk('2026-06-18T15:30:00Z');
  runEventsScript([explicitBefore], '2026-06-18T15:29:59.999Z');
  assert.equal(explicitBefore.hidden, false);

  const explicitAt = mk('2026-06-18T15:30:00Z');
  runEventsScript([explicitAt], '2026-06-18T15:30:00.000Z');
  assert.equal(explicitAt.hidden, true);

  // Invalid date stays unhidden safely.
  const invalid = mk('not-a-date');
  runEventsScript([invalid], '2026-06-18T12:00:00.000Z');
  assert.equal(invalid.hidden, false);
});
