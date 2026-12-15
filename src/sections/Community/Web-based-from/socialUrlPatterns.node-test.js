/* eslint-env node */

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  GITHUB_PROFILE_URL_PATTERN,
  TWITTER_PROFILE_URL_PATTERN,
} = require("./socialUrlPatterns");

const compileHtmlPattern = (pattern, flag = "v") =>
  new RegExp(`^(?:${pattern})$`, flag);

// Browser constraint validation skips pattern matching when an optional input is empty.
const matchesOptionalHtmlPattern = (pattern, value) =>
  value === "" || compileHtmlPattern(pattern, "v").test(value);

test("compiles cleanly under both unicodeSets (v) and unicode (u) flags", () => {
  for (const flag of ["v", "u"]) {
    assert.doesNotThrow(() =>
      compileHtmlPattern(GITHUB_PROFILE_URL_PATTERN, flag),
    );
    assert.doesNotThrow(() =>
      compileHtmlPattern(TWITTER_PROFILE_URL_PATTERN, flag),
    );
  }
});

test("GitHub pattern keeps field optional and accepts valid profile URLs", () => {
  for (const url of [
    "",
    "https://github.com/Prakhar1Ojha",
    "http://github.com/Prakhar1Ojha",
    "https://github.com/Prakhar1Ojha/",
    "https://www.github.com/Prakhar1Ojha/",
    "https://GitHub.com/Prakhar1Ojha",
    "HTTPS://WWW.GITHUB.COM/layer5-io/",
    "https://github.com/user-name-1",
  ]) {
    assert.equal(
      matchesOptionalHtmlPattern(GITHUB_PROFILE_URL_PATTERN, url),
      true,
      url,
    );
  }
});

test("GitHub pattern rejects underscores, A-z punctuation handles, unescaped-dot spoofing, and incomplete paths", () => {
  const re = compileHtmlPattern(GITHUB_PROFILE_URL_PATTERN, "v");
  for (const url of [
    "https://github.com/user_name-1",
    "https://github.com/foo^bar",
    "https://github.com/foo[bar]",
    "https://github.com/foo`bar",
    "https://wwwXgithub.com/Prakhar1Ojha",
    "https://githubXcom/Prakhar1Ojha",
    "https://github.com/",
    "https://github.com/layer5io/layer5",
  ]) {
    assert.equal(re.test(url), false, url);
  }
});

test("Twitter/X pattern keeps field optional and accepts valid profile URLs", () => {
  for (const url of [
    "",
    "https://twitter.com/layer5",
    "https://x.com/layer5",
    "https://x.com/layer5/",
    "https://twitter.com/layer5_io/",
    "https://www.X.com/layer5",
    "HTTPS://WWW.Twitter.COM/Layer5/",
  ]) {
    assert.equal(
      matchesOptionalHtmlPattern(TWITTER_PROFILE_URL_PATTERN, url),
      true,
      url,
    );
  }
});

test("Twitter/X pattern rejects A-z punctuation handles, unescaped-dot spoofing, and incomplete paths", () => {
  const re = compileHtmlPattern(TWITTER_PROFILE_URL_PATTERN, "v");
  for (const url of [
    "https://twitter.com/foo^bar",
    "https://x.com/foo[bar]",
    "https://wwwXtwitter.com/layer5",
    "https://xXcom/layer5",
    "https://x.com/",
    "https://x.com/layer5/status/1",
  ]) {
    assert.equal(re.test(url), false, url);
  }
});

test("Web-based-from wires shared GitHub and Twitter/X patterns onto optional fields", () => {
  const src = fs.readFileSync(path.join(__dirname, "index.js"), "utf8");
  const fieldFor = (id) => {
    const idIdx = src.indexOf(`id="${id}"`);
    assert.ok(idIdx !== -1, `missing Field with id="${id}"`);
    const start = src.lastIndexOf("<Field", idIdx);
    const end = src.indexOf("/>", idIdx);
    assert.ok(start !== -1 && end !== -1, `incomplete Field tag for ${id}`);
    return src.slice(start, end + 2);
  };
  const githubField = fieldFor("github");
  const twitterField = fieldFor("twitter");
  assert.match(githubField, /pattern=\{GITHUB_PROFILE_URL_PATTERN\}/);
  assert.match(twitterField, /pattern=\{TWITTER_PROFILE_URL_PATTERN\}/);
  assert.doesNotMatch(
    githubField,
    /\brequired\b/,
    "github field must stay optional",
  );
  assert.doesNotMatch(
    twitterField,
    /\brequired\b/,
    "twitter field must stay optional",
  );
});
