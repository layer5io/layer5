import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  parseRedirectsYaml,
  deduplicateRedirects,
  normalizeFromPath,
  slugForRedirectUrl,
  generateRedirectFiles,
} from "../generate-redirects.mjs";

test("parseRedirectsYaml extracts fromPath and toPath pairs", () => {
  const sample = [
    "redirects:",
    "  - fromPath: \"/about\"",
    "    toPath: \"/company/about\"",
    "    redirectInBrowser: true",
    "  - fromPath: \"/cloud-native-management/playground.html\"",
    "    toPath: \"https://www.kanvas.new\"",
  ].join("\n");

  const parsed = parseRedirectsYaml(sample);
  assert.deepEqual(parsed, [
    { fromPath: "/about", toPath: "/company/about" },
    { fromPath: "/cloud-native-management/playground.html", toPath: "https://www.kanvas.new" },
  ]);
});

test("deduplicateRedirects merges trailing-slash duplicates and skips sitemap.xml", () => {
  const entries = [
    { fromPath: "/blog/category/landscape", toPath: "/blog/tag/landscape" },
    { fromPath: "/blog/category/landscape/", toPath: "/blog/tag/landscape" },
    { fromPath: "/sitemap.xml", toPath: "/sitemap-index.xml" },
    { fromPath: "/cloud-native-management/playground.html", toPath: "https://www.kanvas.new" },
  ];

  const deduped = deduplicateRedirects(entries);
  assert.deepEqual(deduped, [
    { url: "/blog/category/landscape/", target: "/blog/tag/landscape" },
    { url: "/cloud-native-management/playground.html", target: "https://www.kanvas.new" },
  ]);
});

test("normalizeFromPath preserves file extensions and adds trailing slash to directory paths", () => {
  assert.equal(normalizeFromPath("/about"), "/about/");
  assert.equal(normalizeFromPath("/about/"), "/about/");
  assert.equal(normalizeFromPath("/cloud-native-management/playground.html"), "/cloud-native-management/playground.html");
});

test("slugForRedirectUrl creates clean deterministic filenames", () => {
  assert.equal(slugForRedirectUrl("/blog/category/service-mesh-performance/"), "blog-category-service-mesh-performance");
  assert.equal(slugForRedirectUrl("/cloud-native-management/playground.html"), "cloud-native-management-playground-html");
});

test("generateRedirectFiles writes _index.md and redirect markdown files", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "redirects-test-"));
  const yamlPath = path.join(tmp, "redirects.yaml");
  const outDir = path.join(tmp, "out");
  fs.writeFileSync(yamlPath, "redirects:\n  - fromPath: \"/about\"\n    toPath: \"/company/about\"\n");

  const res = generateRedirectFiles({ yamlPath, outDir });
  assert.equal(res.parsedCount, 1);
  assert.equal(res.writtenCount, 1);
  assert.ok(fs.existsSync(path.join(outDir, "_index.md")));
  const content = fs.readFileSync(path.join(outDir, "about.md"), "utf8");
  assert.match(content, /url: "\/about\/"/);
  assert.match(content, /target: "\/company\/about\/"/);
  assert.match(content, /layout: "redirect"/);
  fs.rmSync(tmp, { recursive: true, force: true });
});
