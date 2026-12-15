import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { urlForFile, yamlRedirects, redirectFrom, buildInventory, LIVE_FILES } from "../url-inventory.mjs";

test("urlForFile: pages and HTML files of a Gatsby build, skipping previews, internals and 404", () => {
  assert.equal(urlForFile("index.html"), "/");
  assert.equal(urlForFile("blog/a/index.html"), "/blog/a/");
  assert.equal(urlForFile("mail/2026/lfx-2026.html"), "/mail/2026/lfx-2026.html");
  assert.equal(urlForFile("cloud-native-management/playground.html/index.html"), "/cloud-native-management/playground.html");
  for (const f of ["pr-preview/pr-1/index.html", "hugo-preview/index.html", "_gatsby/slices/x.html", "404.html", "404/index.html", "app.js", "page-data/app-data.json"]) {
    assert.equal(urlForFile(f), null, f);
  }
});

test("yamlRedirects: fromPath of each entry, quoted or not", () => {
  const yaml = "redirects:\n  - fromPath: \"/books\"\n    toPath: \"/learn/service-mesh-books\"\n  - fromPath: /labs/\n    toPath: /learn/kanvas-labs\n";
  assert.deepEqual(yamlRedirects(yaml), ["/books/", "/labs/"]);
});

test("redirectFrom: block list, flow list, single value, and none", () => {
  assert.deepEqual(redirectFrom("---\ntitle: A\nredirect_from:\n  - /blog/envoy/debug-envoy-proxy/\n- \"/blog/old\"\ntags:\n  - x\n---\nbody"),
    ["/blog/envoy/debug-envoy-proxy/", "/blog/old/"]);
  assert.deepEqual(redirectFrom("---\nredirect_from: [\"/a\", '/b']\n---\n"), ["/a/", "/b/"]);
  assert.deepEqual(redirectFrom("---\nredirect_from: /gsoc/2022\n---\n"), ["/gsoc/2022/"]);
  assert.deepEqual(redirectFrom("---\ntitle: A\n---\nredirect_from:\n  - /not-front-matter\n"), []);
});

test("buildInventory: one row per URL with every source that lists it", () => {
  const inv = buildInventory({ "gatsby-public": ["/", "/a/", null], sitemap: ["/a/"], "redirects.yaml": ["/old/"] });
  assert.equal(inv.count, 3);
  assert.deepEqual(inv.urls, [
    { url: "/", sources: ["gatsby-public"] },
    { url: "/a/", sources: ["gatsby-public", "sitemap"] },
    { url: "/old/", sources: ["redirects.yaml"] },
  ]);
  assert.deepEqual(inv.sources, { "gatsby-public": 2, sitemap: 1, "redirects.yaml": 1 });
});

test("CLI: LIVE_FILES (feeds, sitemap index, llms.txt, robots.txt) are always listed as live-file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "l5-inv-"));
  fs.writeFileSync(path.join(dir, "sitemap.xml"), "<urlset><url><loc>https://layer5.io/blog/feed.xml</loc></url></urlset>");
  const out = path.join(dir, "inv.json");
  const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "../url-inventory.mjs");
  execFileSync(process.execPath, [script, "--sitemap", path.join(dir, "sitemap.xml"), "--out", out]);
  const inv = JSON.parse(fs.readFileSync(out, "utf8"));
  assert.equal(inv.sources["live-file"], LIVE_FILES.length);
  assert.deepEqual(inv.urls.find((r) => r.url === "/blog/feed.xml").sources, ["live-file", "sitemap"]);
  for (const f of ["/llms.txt", "/robots.txt", "/sitemap-index.xml"]) assert.ok(inv.urls.some((r) => r.url === f), f);
});

test("CLI: large --gatsby-files lists do not overflow the call stack", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "l5-inv-large-"));
  try {
    const lines = Array.from({ length: 200000 }, (_, i) => (i < 5 ? `page-${i}/index.html` : `hugo-preview/pr-1/f-${i}.html`));
    const filesTxt = path.join(dir, "gatsby-files.txt");
    const out = path.join(dir, "inv.json");
    fs.writeFileSync(filesTxt, lines.join("\n"));
    const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "../url-inventory.mjs");
    execFileSync(process.execPath, [script, "--gatsby-files", filesTxt, "--out", out]);
    const inv = JSON.parse(fs.readFileSync(out, "utf8"));
    assert.equal(inv.sources["gatsby-public"], 5);
    assert.ok(inv.urls.every((r) => r.url), "inventory holds no null URLs");
    assert.ok(inv.urls.every((r) => r.url), "inventory holds no null URLs");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
