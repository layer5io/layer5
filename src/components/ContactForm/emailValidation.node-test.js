/* eslint-env node */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  REQUIRED_FIELD_MESSAGE,
  handleRequiredEmailInvalid,
  clearCustomValidity,
} = require("./emailValidation");

const REPO_ROOT = path.resolve(__dirname, "../../..");

const FORM_FILES = [
  "src/components/ContactForm/index.js",
  "src/components/CommonForm/index.js",
  "src/components/CommonForm/events.js",
  "src/collections/handbook/writing-program/content-form.js",
  "src/components/Learn-Components/QuizModal/index.js",
];

const stripJsxComments = (source) =>
  source.replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

const createMockInput = (validity) => {
  const calls = [];
  return {
    calls,
    input: {
      validity,
      setCustomValidity(message) {
        calls.push(message);
      },
    },
  };
};

test("handleRequiredEmailInvalid sets required message only when valueMissing", () => {
  const empty = createMockInput({ valueMissing: true, typeMismatch: false });
  handleRequiredEmailInvalid({ target: empty.input });
  assert.deepEqual(empty.calls, [REQUIRED_FIELD_MESSAGE]);

  const malformed = createMockInput({
    valueMissing: false,
    typeMismatch: true,
  });
  handleRequiredEmailInvalid({ target: malformed.input });
  assert.deepEqual(malformed.calls, [""]);

  assert.doesNotThrow(() => handleRequiredEmailInvalid(null));
  assert.doesNotThrow(() => handleRequiredEmailInvalid({ target: {} }));
});

test("clearCustomValidity resets validation state on input", () => {
  const mock = createMockInput({ valueMissing: false, typeMismatch: false });
  clearCustomValidity({ target: mock.input });
  assert.deepEqual(mock.calls, [""]);
  assert.doesNotThrow(() => clearCustomValidity(undefined));
});

test("all active form pattern attributes compile under HTML5 Unicode v flag", () => {
  for (const relPath of FORM_FILES) {
    const activeSource = stripJsxComments(
      fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8"),
    );
    assert.doesNotMatch(
      activeSource,
      /\[a-z0-9\._%\+-\]\+@\[a-z0-9\.-\]\+\\\.\[a-z\]\{2,4\}\$/,
      `${relPath} must not use the broken [a-z]{2,4} email pattern`,
    );
    for (const match of activeSource.matchAll(/pattern="([^"]+)"/g)) {
      assert.doesNotThrow(
        () => new RegExp(match[1], "v"),
        `${relPath} has invalid /v pattern: ${match[1]}`,
      );
    }
  }
});

test("ContactForm, CommonForm, and QuizModal render native type=email inputs", () => {
  const contactSource = stripJsxComments(
    fs.readFileSync(
      path.join(REPO_ROOT, "src/components/ContactForm/index.js"),
      "utf8",
    ),
  );
  const commonSource = stripJsxComments(
    fs.readFileSync(
      path.join(REPO_ROOT, "src/components/CommonForm/index.js"),
      "utf8",
    ),
  );
  const quizSource = stripJsxComments(
    fs.readFileSync(
      path.join(
        REPO_ROOT,
        "src/components/Learn-Components/QuizModal/index.js",
      ),
      "utf8",
    ),
  );

  assert.match(contactSource, /<Field[\s\S]*?type="email"[\s\S]*?id="email"/);
  assert.match(contactSource, /onInvalid=\{handleRequiredEmailInvalid\}/);
  assert.match(commonSource, /<Field[\s\S]*?type="email"[\s\S]*?id="email"/);
  assert.match(
    quizSource,
    /<Field[^>]*type="email"[^>]*id="email"[^>]*onInvalid=\{handleRequiredEmailInvalid\}/,
  );
});

test("Footer, subscribe bands, and CommunityCallCard wire required-only email validity handlers", () => {
  const emailComponents = [
    "src/sections/General/Footer/index.js",
    "src/sections/subscribe/subscribe.js",
    "src/sections/subscribe/SubscribeLearnPath.js",
    "src/components/CommunityCallCard/index.js",
  ];

  for (const relPath of emailComponents) {
    const activeSource = stripJsxComments(
      fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8"),
    );
    assert.match(
      activeSource,
      /<input[\s\S]*?type="email"[\s\S]*?required/,
      `${relPath} must keep native type="email" required`,
    );
    assert.match(
      activeSource,
      /onInvalid=\{handleRequiredEmailInvalid\}/,
      `${relPath} must use handleRequiredEmailInvalid`,
    );
    assert.match(
      activeSource,
      /onInput=\{clearCustomValidity\}/,
      `${relPath} must use clearCustomValidity`,
    );
    assert.doesNotMatch(
      activeSource,
      /setCustomValidity\("Please fill-in this field"\)/,
      `${relPath} must not unconditionally overwrite typeMismatch errors`,
    );
  }
});
