const { test } = require("node:test");
const assert = require("node:assert/strict");
const { observeFeatureCards } = require("./observe-feature-cards");

function setup(matches = true, legacy = false) {
  const observers = [];
  const changes = [];
  let listener;
  const media = { matches };
  const add = (...args) => {
    listener = args.at(-1);
  };
  const remove = (...args) => {
    assert.equal(args.at(-1), listener);
    listener = undefined;
  };
  Object.assign(
    media,
    legacy
      ? { addListener: add, removeListener: remove }
      : { addEventListener: add, removeEventListener: remove },
  );
  const cards = Array.from({ length: 6 }, (_, i) => ({
    getAttribute: () => `Feature${i + 1}`,
  }));
  const browser = {
    matchMedia(query) {
      assert.equal(
        query,
        "(max-width: 992px), (hover: none), (any-pointer: coarse)",
      );
      return media;
    },
    IntersectionObserver: class {
      constructor(callback, options) {
        this.emit = callback;
        this.cards = [];
        this.disconnected = false;
        assert.equal(options.threshold, 0.25);
        observers.push(this);
      }
      observe(card) {
        this.cards.push(card);
      }
      disconnect() {
        this.disconnected = true;
      }
    },
  };
  const cleanup = observeFeatureCards(
    [...cards, null],
    (value) => changes.push([...value]),
    browser,
  );
  const entry = (i, ratio, intersecting = true) => ({
    target: cards[i],
    intersectionRatio: ratio,
    isIntersecting: intersecting,
  });
  return {
    observers,
    changes,
    cleanup,
    entry,
    cards,
    change(value) {
      media.matches = value;
      listener();
    },
    hasListener: () => !!listener,
  };
}

test("SSR and missing browser APIs never update state", () => {
  for (const browser of [undefined, {}, { matchMedia() {} }]) {
    const cleanup = observeFeatureCards(
      [],
      () => assert.fail("unexpected state update"),
      browser,
    );
    cleanup();
  }
});

test("all six cards activate at 25%, exit below it, and can reenter", () => {
  const s = setup();
  const o = s.observers[0];
  assert.deepEqual(o.cards, s.cards);
  o.emit([s.entry(0, 0.1)]);
  assert.deepEqual(s.changes.at(-1), []);
  o.emit([s.entry(0, 0.25), s.entry(1, 0.8)]);
  assert.deepEqual(s.changes.at(-1), ["Feature1", "Feature2"]);
  o.emit([s.entry(0, 0.24), s.entry(1, 0, false)]);
  assert.deepEqual(s.changes.at(-1), []);
  o.emit([s.entry(0, 1)]);
  assert.deepEqual(s.changes.at(-1), ["Feature1"]);
  const count = s.changes.length;
  o.emit([s.entry(0, 1)]);
  assert.equal(s.changes.length, count);
  s.cleanup();
  o.emit([s.entry(1, 1)]);
  assert.equal(s.changes.length, count);
  assert.equal(o.disconnected, true);
  assert.equal(s.hasListener(), false);
});

for (const legacy of [false, true]) {
  test(`device changes recreate observation and ignore stale callbacks (legacy=${legacy})`, () => {
    const s = setup(false, legacy);
    assert.equal(s.observers.length, 0);
    s.change(true);
    const old = s.observers[0];
    old.emit([s.entry(0, 0.5)]);
    s.change(false);
    assert.equal(old.disconnected, true);
    assert.deepEqual(s.changes.at(-1), []);
    s.change(true);
    old.emit([s.entry(0, 1)]);
    assert.deepEqual(s.changes.at(-1), []);
    s.observers[1].emit([s.entry(1, 0.5)]);
    assert.deepEqual(s.changes.at(-1), ["Feature2"]);
    s.cleanup();
    assert.equal(s.hasListener(), false);
  });
}
