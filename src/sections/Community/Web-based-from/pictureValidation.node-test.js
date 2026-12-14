/* eslint-env node */

const test = require("node:test");
const assert = require("node:assert/strict");
const { validatePictureUrl } = require("./pictureValidation");

test("accepts empty and whitespace-only values because Picture is optional", () => {
  assert.equal(validatePictureUrl(""), undefined);
  assert.equal(validatePictureUrl("   "), undefined);
  assert.equal(validatePictureUrl(undefined), undefined);
});

test("accepts http and https image URLs including query strings and fragments", () => {
  assert.equal(validatePictureUrl("https://example.com/me.PNG"), undefined);
  assert.equal(validatePictureUrl("http://example.com/avatar.jpeg"), undefined);
  assert.equal(
    validatePictureUrl(
      "https://avatars.githubusercontent.com/u/12345.png?size=200",
    ),
    undefined,
  );
  assert.equal(
    validatePictureUrl("https://cdn.example.com/assets/photo.webp#avatar"),
    undefined,
  );
  assert.equal(
    validatePictureUrl("  https://cdn.example.com/v1.0/icon.svg?v=2#main  "),
    undefined,
  );
  assert.equal(
    validatePictureUrl("https://example.com/avatar.%70ng"),
    undefined,
  );
});

test("rejects non-image paths even when query strings or parent directories look like images", () => {
  assert.equal(
    validatePictureUrl("https://example.com/profile?file=avatar.png"),
    "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).",
  );
  assert.equal(
    validatePictureUrl("https://example.com/photo.png/profile"),
    "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).",
  );
  assert.equal(
    validatePictureUrl("https://example.com/me.pdf"),
    "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).",
  );
});

test("rejects data URIs case-insensitively and non-HTTP(S) schemes", () => {
  assert.equal(
    validatePictureUrl("data:image/png;base64,AAAA"),
    "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.",
  );
  assert.equal(
    validatePictureUrl("DATA:image/png;base64,AAAA.png"),
    "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.",
  );
  assert.equal(
    validatePictureUrl("javascript:alert(1).png"),
    "Please enter a URL starting with http:// or https:// to an image file.",
  );
  assert.equal(
    validatePictureUrl("ftp://files.example.com/photo.png"),
    "Please enter a URL starting with http:// or https:// to an image file.",
  );
  assert.equal(
    validatePictureUrl("not a url"),
    "Please enter a URL to an image file.",
  );
  assert.equal(
    validatePictureUrl("https://example.com/avatar.%E0%A4%A.png"),
    "Please enter a URL to an image file.",
  );
});

test("validates Google Drive links strictly on drive.google.com hostname", () => {
  assert.equal(
    validatePictureUrl("https://drive.google.com/file/d/abc123/view"),
    undefined,
  );
  assert.equal(
    validatePictureUrl(
      "https://drive.google.com/file/d/abc123/view?usp=sharing",
    ),
    undefined,
  );
  assert.equal(
    validatePictureUrl(
      "https://drive.google.com/file/d/abc123/uc?export=download",
    ),
    undefined,
  );
  assert.equal(
    validatePictureUrl("https://drive.google.com/file/d/abc123/uc"),
    undefined,
  );
  assert.match(
    validatePictureUrl("https://drive.google.com/open?id=1"),
    /direct Google Drive file link/,
  );
  assert.match(
    validatePictureUrl("https://DRIVE.GOOGLE.COM/file/d/abc123?next=/view"),
    /direct Google Drive file link/,
  );
  assert.equal(
    validatePictureUrl("https://evil.example/drive.google.com/file/d/abc/view"),
    "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).",
  );
});
