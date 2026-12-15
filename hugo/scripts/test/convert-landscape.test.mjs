import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { convertModule, run } from "../convert-landscape.mjs";

test("convertModule: single export becomes the value; image imports become /images/ paths", () => {
  const src = [
    "import Vulcand from \"../../assets/images/service-mesh-icons/vulcan.svg\";",
    "",
    "export const non_functional = [{",
    "  name: \"Vulcand\", // trailing comment",
    "  timeline_order: 1,",
    "  icon: Vulcand,",
    "}, { name: \"Plain\", \"quoted-key\": `t` },];",
  ].join("\n");
  const { value, images } = convertModule(src);
  assert.deepEqual(value, [
    { name: "Vulcand", timeline_order: 1, icon: "/images/service-mesh-icons/vulcan.svg" },
    { name: "Plain", "quoted-key": "t" },
  ]);
  assert.deepEqual(images, [{ name: "Vulcand", from: "../../assets/images/service-mesh-icons/vulcan.svg", sub: "service-mesh-icons/vulcan.svg" }]);
});

test("convertModule: several exports become an object keyed by export name", () => {
  assert.deepEqual(convertModule("export const a = [1];\nexport const b = { c: 2 };").value, { a: [1], b: { c: 2 } });
});

test("convertModule: the sandbox has no Node globals and rejects non-image imports", () => {
  assert.throws(() => convertModule("export const x = process.env;"), /process is not defined/);
  assert.throws(() => convertModule("export const x = require(\"fs\");"), /require is not defined/);
  assert.throws(() => convertModule("import fs from \"node:fs\";\nexport const x = 1;"), /only image imports/);
  assert.throws(() => convertModule("const x = 1;"), /no "export const"/);
});

test("run: writes JSON + copies images, and a second run changes nothing (idempotent)", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "landscape-"));
  const src = path.join(tmp, "src/collections/landscape");
  fs.mkdirSync(src, { recursive: true });
  fs.mkdirSync(path.join(tmp, "src/assets/images/icons"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "src/assets/images/icons/x.svg"), "<svg/>");
  fs.writeFileSync(path.join(src, "b.js"), "import X from \"../../assets/images/icons/x.svg\";\nexport const b = [{ icon: X }];\n");
  fs.writeFileSync(path.join(src, "a.js"), "export const a = [{ n: 1 }];\n");
  const dest = path.join(tmp, "data/landscape");
  const assets = path.join(tmp, "assets");
  const opts = { src, dest, assets, log: () => {} };
  const first = run(opts);
  assert.deepEqual(first.files, ["a.js", "b.js"]);
  assert.equal(first.written, 3);
  assert.equal(fs.readFileSync(path.join(dest, "b.json"), "utf8"), "[\n  {\n    \"icon\": \"/images/icons/x.svg\"\n  }\n]\n");
  assert.equal(fs.readFileSync(path.join(assets, "images/icons/x.svg"), "utf8"), "<svg/>");
  assert.equal(run(opts).written, 0);
  fs.rmSync(tmp, { recursive: true, force: true });
});
