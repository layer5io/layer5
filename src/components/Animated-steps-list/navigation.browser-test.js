// Run against a Gatsby preview with Playwright on NODE_PATH.
// BASE_URL is required; CHROMIUM_PATH can select an installed browser.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const baseURL = process.env.BASE_URL;
if (!baseURL) throw new Error("Set BASE_URL to the locally served site");

const path = "/cloud-native-management/meshery/getting-started";
const otherPath = "/projects/cloud-native-performance";

async function clearScrollCalls(page) {
  await page.evaluate(() => {
    window.sidebarScrollCalls = [];
  });
}

async function assertScrollBehavior(page, behavior) {
  const calls = await page.evaluate(() => window.sidebarScrollCalls);
  assert.ok(calls.length > 0, "The destination must be aligned");
  assert.ok(
    calls.every((call) => call.behavior === behavior),
    `Expected only ${behavior} alignment, received ${JSON.stringify(calls)}`,
  );
}

async function checkHistory(page, reducedMotion) {
  await page.emulateMedia({ reducedMotion });
  await page.addInitScript(() => {
    window.sidebarScrollCalls = [];
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (["install", "patterns", "performance"].includes(this.id)) {
        window.sidebarScrollCalls.push({
          id: this.id,
          behavior: options?.behavior || "auto",
        });
      }
      return scrollIntoView.call(this, options);
    };
  });
  await page.goto(`${baseURL}${otherPath}`);
  await page.waitForFunction(() => typeof window.___navigate === "function");
  await page.evaluate((to) => {
    window.___navigate(to, { state: { sidebarRegression: "retained" } });
  }, path);
  await page.waitForURL(`${baseURL}${path}`);
  const sidebar = page.getByRole("navigation", {
    name: "Getting started steps",
  });
  await sidebar
    .getByRole("link", { name: "Scroll to Install step", exact: true })
    .waitFor();

  await page.evaluate(() => {
    const target = document.getElementById("patterns");
    window.scrollTo(
      0,
      window.scrollY + target.getBoundingClientRect().top - 150,
    );
  });
  await page.waitForFunction(
    () =>
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
      "#patterns",
  );
  const original = await page.evaluate(() => ({
    y: window.scrollY,
    key: window.history.state.key,
    length: window.history.length,
  }));
  const savedKey = `@@scroll|${path}|${original.key}`;
  await page.waitForFunction(
    ({ key, y }) => JSON.parse(sessionStorage.getItem(key)) === y,
    { key: savedKey, y: original.y },
  );

  const keys = new Set([original.key]);
  for (const [index, name] of [
    "Performance",
    "Install",
    "Patterns",
  ].entries()) {
    await clearScrollCalls(page);
    await sidebar
      .getByRole("link", { name: `Scroll to ${name} step`, exact: true })
      .click();
    await page.waitForFunction(
      (hash) => window.location.hash === hash,
      `#${name.toLowerCase()}`,
    );
    await page.waitForFunction(
      (name) => document.activeElement?.textContent === name,
      name,
    );
    await page.waitForTimeout(800);
    await assertScrollBehavior(
      page,
      reducedMotion === "reduce" ? "auto" : "smooth",
    );
    const entry = await page.evaluate(() => ({
      key: window.history.state.key,
      length: window.history.length,
      metadata: window.history.state.sidebarRegression,
    }));
    assert.ok(
      !keys.has(entry.key),
      "Each sidebar entry needs its own scroll identity",
    );
    keys.add(entry.key);
    assert.equal(entry.metadata, "retained");
    assert.equal(entry.length, original.length + index + 1);
    assert.equal(
      await page.evaluate(
        (key) => JSON.parse(sessionStorage.getItem(key)),
        savedKey,
      ),
      original.y,
    );
  }

  await clearScrollCalls(page);
  await sidebar
    .getByRole("link", { name: "Scroll to Patterns step", exact: true })
    .click();
  await assertScrollBehavior(
    page,
    reducedMotion === "reduce" ? "auto" : "smooth",
  );
  assert.equal(await page.evaluate(() => history.length), original.length + 3);
  await clearScrollCalls(page);
  await page.goBack();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Install",
  );
  await assertScrollBehavior(page, "auto");
  await clearScrollCalls(page);
  await page.goForward();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Patterns",
  );
  await assertScrollBehavior(page, "auto");

  await page.evaluate((to) => window.___navigate(to), otherPath);
  await page.waitForURL(`${baseURL}${otherPath}`);
  await page.evaluate(() => history.go(-4));
  await page.waitForURL(`${baseURL}${path}`);
  await page.waitForFunction(
    ({ y, key }) =>
      Math.abs(window.scrollY - y) < 2 &&
      history.state.key === key &&
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
        "#patterns",
    original,
  );
  assert.equal(
    await page.evaluate(
      (key) => JSON.parse(sessionStorage.getItem(key)),
      savedKey,
    ),
    original.y,
  );
  await page.goto(`${baseURL}${path}#performance`);
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Performance",
  );
  await assertScrollBehavior(page, "auto");
  await page.reload();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Performance",
  );
  await assertScrollBehavior(page, "auto");
}

async function checkPlatformSelection(page) {
  for (const name of ["Kubernetes", "Docker", "Docker"]) {
    await page
      .getByRole("link", { name: "Scroll to Install step", exact: true })
      .click();
    await page.waitForTimeout(900);
    await clearScrollCalls(page);
    await page.locator(`#install a[aria-label="${name}"]`).click();
    await page.waitForTimeout(1000);
    const state = await page.evaluate(
      (name) => ({
        selected: document
          .getElementById("platform-" + name.toLowerCase())
          .classList.contains("single-platform-selected"),
        scrollCalls: window.sidebarScrollCalls,
        focus: document.activeElement.getAttribute("aria-label"),
      }),
      name,
    );
    assert.equal(state.selected, true);
    assert.deepEqual(
      state.scrollCalls,
      [],
      "Platform selection must not re-run sidebar alignment",
    );
    assert.equal(state.focus, name, "Keep focus on the platform logo");
  }
}

async function checkInterruptedNavigation(page, destination) {
  const startsWithPatternsVisible = destination === "Patterns";
  const hash = `#${destination.toLowerCase()}`;
  await page.goto(`${baseURL}${path}`);
  const link = page.getByRole("link", {
    name: `Scroll to ${destination} step`,
    exact: true,
  });
  await link.waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const patternsTop = await page
    .locator("#patterns")
    .evaluate(
      (element) => element.getBoundingClientRect().top + window.scrollY,
    );
  // Leave room to scroll upward even if the hero is short on this build.
  const viewport = page.viewportSize();
  await page.setViewportSize({
    ...viewport,
    height: Math.min(viewport.height, Math.floor(patternsTop) - 48),
  });
  const positions = await page.locator("#patterns").evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    const boundary = window.scrollY + top - window.innerHeight;
    return {
      start: boundary + height * 0.6,
      installOnly: boundary - 1,
    };
  });
  const readViewport = () => ({
    y: window.scrollY,
    current: document.querySelector(".indicator-link[aria-current=step]")?.hash,
    ratios: ["install", "patterns", "performance"].map((id) => {
      const { top, bottom, height } = document
        .getElementById(id)
        .getBoundingClientRect();
      return (
        Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0)) /
        height
      );
    }),
  });
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    startsWithPatternsVisible ? positions.start : positions.installOnly,
  );
  await page.waitForFunction(
    () =>
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
      "#install",
  );

  const target = page.locator(hash);
  // Hold the scroll at its starting position so the reversal is deterministic.
  await target.evaluate((element) => {
    element.scrollIntoView = () => {};
  });
  let before;
  let after;
  try {
    await link.click();
    await page.waitForFunction(
      ({ destination, hash }) =>
        document.activeElement?.textContent === destination &&
        window.location.hash === hash &&
        document.querySelector(".indicator-link[aria-current=step]")?.hash ===
          hash,
      { destination, hash },
    );
    before = await page.evaluate(readViewport);
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      startsWithPatternsVisible
        ? positions.installOnly
        : positions.installOnly - 16,
    );
    after = await page.evaluate(readViewport);
  } finally {
    await target.evaluate((element) => {
      delete element.scrollIntoView;
    });
  }
  assert.equal(before.current, hash);
  assert.ok(after.y < before.y, "The reversal must move the viewport upward");
  assert.deepEqual(
    before.ratios.map((ratio) => ratio >= 0.4),
    [true, startsWithPatternsVisible, false],
  );
  assert.deepEqual(
    after.ratios.map((ratio) => ratio >= 0.4),
    [true, false, false],
  );
  await page.waitForFunction(
    (y) =>
      window.scrollY === y &&
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
        "#install",
    after.y,
  );
  const state = await page.evaluate(() => ({
    hash: window.location.hash,
    focus: document.activeElement?.textContent,
  }));
  assert.deepEqual(state, { hash, focus: destination });
  await page.setViewportSize(viewport);
}

async function checkRepeatedScrollOffset(page) {
  await page.goto(`${baseURL}${path}`);
  await page.evaluate(() => {
    document.getElementById("patterns").scrollIntoView({ behavior: "instant" });
  });
  await page.waitForFunction(
    () =>
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
      "#patterns",
  );
  const y = await page.evaluate(async () => {
    const patternsTop = document
      .getElementById("patterns")
      .getBoundingClientRect().top;
    window.scrollTo({
      top: window.scrollY + patternsTop - window.innerHeight - 1,
      behavior: "instant",
    });
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    return window.scrollY;
  });
  await page.waitForFunction(
    () =>
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
      "#install",
  );

  const target = page.locator("#performance");
  await target.evaluate((element) => {
    element.scrollIntoView = () => {};
  });
  try {
    await page
      .getByRole("link", { name: "Scroll to Performance step", exact: true })
      .click();
    await page.waitForFunction(
      () =>
        document.activeElement === document.querySelector("#performance h3"),
    );
  } finally {
    await target.evaluate((element) => {
      delete element.scrollIntoView;
    });
  }

  const readState = () => ({
    y: window.scrollY,
    hash: window.location.hash,
    focus: document.activeElement?.textContent,
    current: document.querySelector(".indicator-link[aria-current=step]")?.hash,
    visible: ["install", "patterns", "performance"].filter((id) => {
      const { top, bottom, height } = document
        .getElementById(id)
        .getBoundingClientRect();
      return (
        Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height * 0.4
      );
    }),
  });
  const expected = {
    y,
    hash: "#performance",
    focus: "Performance",
    visible: ["install"],
  };
  assert.deepEqual(await page.evaluate(readState), {
    ...expected,
    current: "#performance",
  });
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await page.waitForFunction(
    () =>
      document.querySelector(".indicator-link[aria-current=step]")?.hash ===
      "#install",
  );
  assert.deepEqual(await page.evaluate(readState), {
    ...expected,
    current: "#install",
  });
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  });
  try {
    for (const motion of ["no-preference", "reduce"]) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });
      await checkHistory(page, motion);
      await checkPlatformSelection(page);
      await page.close();
    }
    const tallPage = await browser.newPage({
      viewport: { width: 1440, height: 1200 },
      reducedMotion: "no-preference",
    });
    tallPage.setDefaultTimeout(15000);
    await checkInterruptedNavigation(tallPage, "Patterns");
    await checkInterruptedNavigation(tallPage, "Performance");
    await tallPage.close();
    const repeatedOffsetPage = await browser.newPage({
      viewport: { width: 1440, height: 1200 },
      reducedMotion: "no-preference",
    });
    repeatedOffsetPage.setDefaultTimeout(15000);
    await checkRepeatedScrollOffset(repeatedOffsetPage);
    await repeatedOffsetPage.close();
    console.log(
      "Sidebar history, motion, platform selection, and interrupted navigation passed",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
