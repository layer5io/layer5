const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const imagesDir = path.join(__dirname, "../../../assets/images");
const component = fs.readFileSync(path.join(__dirname, "index.js"), "utf8");

const webpSize = (file) => {
  const b = fs.readFileSync(file);
  assert.equal(b.toString("ascii", 0, 4), "RIFF");
  assert.equal(b.toString("ascii", 8, 12), "WEBP");
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8 ") {
    return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  if (kind === "VP8X") {
    return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
  }
  const bits = b.readUInt32LE(21);
  return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
};

const original = path.join(imagesDir, "meshery-dashboard-hero-image.webp");
const variants = [
  { name: "meshery-dashboard-hero-image-750w.webp", w: 750 },
  { name: "meshery-dashboard-hero-image-1080w.webp", w: 1080 },
];

for (const v of variants) {
  test(`${v.name} is a ${v.w}px-wide WebP smaller than the original`, () => {
    const file = path.join(imagesDir, v.name);
    assert.ok(fs.existsSync(file), `${v.name} must exist`);
    const o = webpSize(original);
    const s = webpSize(file);
    assert.equal(s.w, v.w);
    assert.ok(Math.abs(s.h - (o.h * v.w) / o.w) <= 1, "aspect ratio preserved");
    assert.ok(fs.statSync(file).size < fs.statSync(original).size);
    // Larger than Gatsby's 10 KB inline threshold, so it is emitted as a URL.
    assert.ok(fs.statSync(file).size > 10000);
  });
}

test("hero <img> offers all three widths through srcSet and sizes", () => {
  assert.match(component, /srcSet=\{`\$\{imgHero750\} 750w, \$\{imgHero1080\} 1080w, \$\{imgHero\} 1690w`\}/);
  assert.match(component, /sizes="\(max-width: 767px\) 100vw, \(max-width: 1200px\) 60vw, \(max-width: 1600px\) 55vw, 49vw"/);
  assert.match(component, /src=\{imgHero\}/);
  assert.match(component, /className="imgHero"/);
});

test("hero <img> declares the original WebP's intrinsic width and height", () => {
  const img = component.match(/<img\s+className="imgHero"[\s\S]*?\/>/);
  assert.ok(img, "hero <img className=\"imgHero\"> must exist");
  const w = img[0].match(/\bwidth="(\d+)"/);
  const h = img[0].match(/\bheight="(\d+)"/);
  assert.ok(w && h, "width and height must be plain integers, not percentages");
  const o = webpSize(original);
  assert.deepEqual({ w: Number(w[1]), h: Number(h[1]) }, o);
});
