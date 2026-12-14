/* eslint-env node */

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const {
  IMMUTABLE_CACHE_CONTROL,
  REVALIDATE_CACHE_CONTROL,
  createNetlifyHeaders,
} = require("./cache-headers");

describe("createNetlifyHeaders", () => {
  const headers = createNetlifyHeaders();
  const keys = Object.keys(headers);

  it("sets security headers and default revalidation on /*", () => {
    assert.deepEqual(headers["/*"], [
      "X-Frame-Options: SAMEORIGIN",
      "Content-Security-Policy: frame-ancestors 'self'",
      REVALIDATE_CACHE_CONTROL,
    ]);
  });

  it("marks /static/* and content-hashed root JS/CSS chunks immutable", () => {
    for (const pattern of ["/static/*", "/*.js", "/*.css"]) {
      assert.deepEqual(headers[pattern], [IMMUTABLE_CACHE_CONTROL]);
    }
  });

  it("forces revalidation for HTML, service worker, app-data, page-data, and unhashed JS directories after /*.js", () => {
    const jsIndex = keys.indexOf("/*.js");
    const cssIndex = keys.indexOf("/*.css");
    assert.ok(jsIndex > -1 && cssIndex > -1);

    for (const pattern of [
      "/*.html",
      "/sw.js",
      "/app-data.json",
      "/page-data/*",
      "/embed-test/*",
      "/~partytown/*",
    ]) {
      assert.deepEqual(headers[pattern], [REVALIDATE_CACHE_CONTROL]);
      assert.ok(
        keys.indexOf(pattern) > Math.max(jsIndex, cssIndex),
        `${pattern} must appear after /*.js and /*.css`
      );
    }
  });

  it("keeps total rule count compact instead of emitting per-file entries", () => {
    assert.equal(keys.length, 10);
  });
});
