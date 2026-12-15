import test from "node:test";
import assert from "node:assert/strict";
import { extractHead, parseAttrs, decodeEntities, imageStem, compareField, diffHeads, diffSite, htmlFileFor, readAccept, markdownReport } from "../head-diff.mjs";

const gatsbyHead = `<!DOCTYPE html><html><head><meta charSet="utf-8"/><style>.x{}</style>
<meta name="description" content="Layer5&#x27;s &amp; Meshery" data-gatsby-head="true"/>
<meta property="og:title" content="Blog" data-gatsby-head="true"/>
<meta property="og:image" content="https://layer5.io/static/76c19b76901449806f78915cf47038aa/readme-agents.webp"/>
<meta property="og:url" content="https://layer5.io/blog"/>
<meta name="twitter:card" content="summary_large_image"/>
<title data-gatsby-head="true">Blog</title>
<link rel="canonical" href="https://layer5.io/blog" data-gatsby-head="true"/>
<script>var t = '<meta name="robots" content="noindex">';</script>
</head><body><meta name="description" content="in body, ignored"></body></html>`;

// Hugo --minify drops quotes where it can.
const hugoHead = `<!doctype html><html lang=en><head><meta charset=utf-8><title>Blog</title>
<meta name=description content="Layer5's &amp; Meshery"><link rel=canonical href=https://layer5.io/blog/>
<meta property="og:title" content="Blog"><meta property="og:image" content="https://layer5.io/blog/readme-agents_hu_0123456789abcdef.webp">
<meta property="og:url" content="https://layer5.io/blog/"><meta name=twitter:card content=summary_large_image></head><body></body></html>`;

test("parseAttrs: quoted, single-quoted, unquoted and bare attributes", () => {
  assert.deepEqual(parseAttrs(" name=description content=\"a b\" data-x='y' async"), { name: "description", content: "a b", "data-x": "y", async: "" });
});

test("decodeEntities: named, decimal and hex", () => {
  assert.equal(decodeEntities("a &amp; b &#39;c&#x27; &quot;d&quot; &nbsp;&rsquo;"), "a & b 'c' \"d\"  ’");
});

test("extractHead: Gatsby head, scripts/styles skipped, body ignored, entities decoded", () => {
  const h = extractHead(gatsbyHead);
  assert.equal(h.title, "Blog");
  assert.equal(h.description, "Layer5's & Meshery");
  assert.equal(h.canonical, "https://layer5.io/blog");
  assert.equal(h["twitter:card"], "summary_large_image");
  assert.equal(h.robots, undefined);
});

test("extractHead: minified Hugo head and meta refresh stubs", () => {
  const h = extractHead(hugoHead);
  assert.equal(h.description, "Layer5's & Meshery");
  assert.equal(h.canonical, "https://layer5.io/blog/");
  assert.equal(extractHead("<meta http-equiv=\"refresh\" content=\"0; URL='/company/about'\" /><link rel=\"canonical\" href=\"https://layer5.io/company/about\" />").refresh, "/company/about");
  assert.equal(extractHead("<meta http-equiv=refresh content=\"0; url=/company/about/\">").refresh, "/company/about/");
});

test("imageStem: Gatsby /static/<hash>/, webpack -<hash> and Hugo _hu_<hash> forms reduce to the file stem", () => {
  assert.equal(imageStem("https://layer5.io/static/76c19b76901449806f78915cf47038aa/readme-agents.webp"), "readme-agents");
  assert.equal(imageStem("https://layer5.io/static/sistent-icon-color-9e82a5f978d2a6419c2946c25dc7047d.png"), "sistent-icon-color");
  assert.equal(imageStem("https://layer5.io/blog/x/readme-agents_hu_0123456789abcdef.webp"), "readme-agents");
  assert.equal(imageStem("https://layer5.io/blog/x/hero%20image.png"), "hero image");
});

test("compareField: trailing slash and image path are expected, text changes are not", () => {
  assert.equal(compareField("title", "A", "A"), null);
  assert.deepEqual(compareField("canonical", "https://layer5.io/blog", "https://layer5.io/blog/"), { kind: "expected", rule: "trailing-slash" });
  assert.deepEqual(compareField("canonical", "https://layer5.io/blog", "/blog/"), { kind: "unexpected" }, "relative canonical is a regression");
  assert.deepEqual(compareField("og:url", "https://layer5.io/community/events/2", "https://layer5.io/community/events/"), { kind: "unexpected" });
  assert.deepEqual(compareField("refresh", "/company/about", "/company/about/"), { kind: "expected", rule: "trailing-slash" });
  assert.deepEqual(compareField("og:image", "https://layer5.io/static/abc/x.png", "https://layer5.io/blog/a/x_hu_0123456789abcdef.webp"), { kind: "expected", rule: "image-path" });
  assert.deepEqual(compareField("og:image", "https://layer5.io/static/abc/x.png", "https://layer5.io/images/y.png"), { kind: "unexpected" });
  assert.deepEqual(compareField("description", "a", "b"), { kind: "unexpected" });
  assert.deepEqual(compareField("title", undefined, "Usage Guide"), { kind: "expected", rule: "added" });
  assert.deepEqual(compareField("robots", undefined, "noindex"), { kind: "unexpected" }, "a new robots tag is never \"added\"");
  assert.deepEqual(compareField("description", "a", undefined), { kind: "unexpected" }, "a dropped tag is a regression");
  assert.deepEqual(compareField("og:image", "data:image/webp;base64,AAA", "https://layer5.io/x.webp"), { kind: "expected", rule: "gatsby-image-broken" });
  assert.deepEqual(compareField("og:image", "https://layer5.io/images/gone.webp", "https://layer5.io/images/layer5-gradient.webp",
    { gatsbyImageServed: { "https://layer5.io/images/gone.webp": false } }), { kind: "expected", rule: "gatsby-image-broken" });
});

test("diffHeads: redirect stubs compare targets; missing Hugo images and accepted changes", () => {
  assert.deepEqual(diffHeads({ refresh: "/a", canonical: "https://layer5.io/a" }, { refresh: "/a/", canonical: "/a/" }).map((d) => d.rule), ["trailing-slash"]);
  assert.equal(diffHeads({ refresh: "/a" }, { title: "A" })[0].rule, "page-on-hugo-only");
  const g = { title: "T", "og:image": "https://layer5.io/static/abc/x.png" };
  const h = { title: "T", "og:image": "https://layer5.io/x/x.png" };
  assert.equal(diffHeads(g, h, { hugoHas: () => true })[0].kind, "expected");
  assert.equal(diffHeads(g, h, { hugoHas: () => false })[0].rule, "hugo-image-missing");
  const accept = readAccept("# comment\n/blog/category/.*  (og:|twitter:)?description  # typo fix\n");
  const d = diffHeads({ description: "operatate" }, { description: "operate" }, { url: "/blog/category/ai/", accept });
  assert.deepEqual(d.map((x) => [x.kind, x.rule]), [["expected", "accepted: typo fix"]]);
  assert.equal(diffHeads({ description: "operatate" }, { description: "operate" }, { url: "/blog/", accept })[0].kind, "unexpected");
});

test("htmlFileFor: page URLs map to index.html, file URLs are skipped", () => {
  assert.equal(htmlFileFor("/"), "index.html");
  assert.equal(htmlFileFor("/blog/"), "blog/index.html");
  assert.equal(htmlFileFor("/blog/meshery-v0.7/"), "blog/meshery-v0.7/index.html");
  assert.equal(htmlFileFor("/blog/feed.xml"), null);
});

test("diffSite + markdownReport: counts and report sections", () => {
  const snap = { source: "test", pages: { "/a/": extractHead(gatsbyHead), "/b/": { title: "B" }, "/gone/": null } };
  const html = { "/a/": hugoHead, "/b/": "<title>Not B</title>" };
  const r = diffSite(snap, (u) => html[u] ?? null, { hugoHas: () => true });
  assert.deepEqual(r.counts, { urls: 3, compared: 2, same: 0, expectedOnly: 1, unexpected: 1, skipped: 1, missingHugo: 0 });
  const md = markdownReport(r);
  assert.match(md, /## Expected differences/);
  assert.match(md, /### \/b\//);
  assert.match(md, /\| title \| `B` \| `Not B` \|/);
});

test("diffSite: a Hugo stub that skips a Gatsby redirect chain is expected", () => {
  const snap = { source: "t", pages: { "/a/": { refresh: "/b" }, "/b/": { refresh: "/c" }, "/x/": { refresh: "/y" } } };
  const html = { "/a/": "<meta http-equiv=refresh content=\"0; url=/c/\">", "/b/": "<meta http-equiv=refresh content=\"0; url=/c/\">", "/x/": "<meta http-equiv=refresh content=\"0; url=/z/\">" };
  const r = diffSite(snap, (u) => html[u]);
  assert.deepEqual(r.expectedRules, { "redirect-chain-collapsed (refresh)": 1, "trailing-slash (refresh)": 1 });
  assert.deepEqual(r.rows.filter((x) => x.status === "unexpected").map((x) => x.url), ["/x/"]);
});
