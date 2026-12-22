// Content shortcodes, image partial and page shells (P2-05/P2-06/P2-07): static checks that need no Hugo build.
// Set HUGO_PUBLIC=<dir> (a built site) to also check the rendered shortcode gallery and the event pager.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const shortcode = (n) => read(`layouts/shortcodes/${n}.html`);
// Hugo: a shortcode whose template reads .Inner must be closed; one that does not must NOT be closed.
const readsInner = (src) => /\.Inner\b/.test(src.replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, ""));

test("copy button strips a leading \"$ \" on each line and trailing blank lines", () => {
  const src = read("assets/js/content.js");
  const start = src.indexOf("const copyText = ");
  const end = src.indexOf("\n  window.l5CopyText = copyText", start);
  assert.ok(start !== -1 && end !== -1, "copyText not found in content.js");
  const expression = src.slice(start, end).replace(/^const copyText = /, "");
  const copyText = new Function(`return ${expression}`)();
  assert.equal(copyText("$ mesheryctl system start\n$ mesheryctl system check\n\n"), "mesheryctl system start\nmesheryctl system check");
  assert.equal(copyText("echo \"$ not a prompt\"\n  $ indented stays"), "echo \"$ not a prompt\"\n  $ indented stays");
  assert.equal(copyText("$no-space stays"), "$no-space stays");
});

test("every shortcode in data/migration.json exists, except ones still open", () => {
  const { shortcodes } = JSON.parse(read("data/migration.json"));
  for (const s of shortcodes) {
    if (/^open/.test(s.status) || s.name === "fenced code") continue;
    assert.ok(fs.existsSync(path.join(root, `layouts/shortcodes/${s.name}.html`)), `missing layouts/shortcodes/${s.name}.html`);
  }
});

test("paired shortcodes read .Inner; parameter-only ones do not (the converter closes exactly the former)", () => {
  for (const n of ["callout", "meet-the-maintainer"]) assert.ok(readsInner(shortcode(n)), `${n} should read .Inner`);
  for (const n of ["blockquote", "blockquote-alt", "inline-quotes", "button", "cta-fullwidth", "playground-cta", "docker-extension-cta"]) {
    assert.ok(!readsInner(shortcode(n)), `${n} must not read .Inner`);
  }
});

test("component and shell CSS use main.css tokens (color literals only inside token definitions)", () => {
  for (const f of ["assets/css/components.css", "assets/css/layouts.css"]) {
    const css = read(f)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(?:^|\n)\s*(?::root|\[data-theme="dark"\])\s*\{[^}]*\}/g, "");
    const hit = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i.exec(css);
    assert.equal(hit, null, `${f} has a color literal: ${hit?.[0]}`);
  }
});

test("every stylesheet and script in assets/ is loaded by head.html, scripts.html or a shortcode/layout", () => {
  const layouts = [];
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) layouts.push(read(p));
  });
  walk("layouts");
  const all = layouts.join("\n");
  assert.match(all, /resources\.Match "css\/islands\/global\/\*\.css"/);
  for (const f of [...fs.readdirSync(path.join(root, "assets/css")).filter((n) => n.endsWith(".css")).map((n) => `css/${n}`),
    "js/site.js"]) { // the other top-level scripts are imported by site.js (js-budget.test.mjs checks)
    assert.ok(all.includes(`"${f}"`), `${f} is not loaded by any template`);
  }
});

// Phase 3 per-area files load by name (head.html / scripts.html): the page's section, type or layout, or a front
// matter `styles:` / `scripts:` entry. A file no page names is dead weight.
test("every css/sections and js/sections file is named by some page", () => {
  assert.match(read("layouts/partials/head.html"), /css\/sections\/%s\.css/);
  assert.match(read("layouts/partials/scripts.html"), /js\/sections\/%s\.js/);
  const names = new Set(["home"]);
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) {
      names.add(e.name); walk(p); return;
    }
    if (!p.endsWith(".md")) return;
    const fm = /^---\n([\s\S]*?)\n---/.exec(read(p))?.[1] ?? "";
    for (const m of fm.matchAll(/^\s*(?:layout|type):\s*["']?([\w-]+)/gm)) names.add(m[1]);
    for (const m of fm.matchAll(/^\s*(?:styles|scripts):\s*\[([^\]]*)\]/gm)) m[1].split(",").forEach((n) => names.add(n.trim().replace(/["']/g, "")));
  });
  walk("content");
  for (const [dir, ext] of [["assets/css/sections", ".css"], ["assets/js/sections", ".js"]]) {
    if (!fs.existsSync(path.join(root, dir))) continue;
    for (const n of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith(ext))) {
      assert.ok(names.has(n.slice(0, -ext.length)), `${dir}/${n} is not named by any page (section, type, layout, styles or scripts)`);
    }
  }
});

test("image partial fails the build without alt unless decorative", () => {
  const src = read("layouts/partials/image.html");
  assert.match(src, /if not \(or \.alt \.decorative\)/);
  assert.match(src, /errorf "image\.html: alt is required/);
});

test("callout accepts the types the converter emits and warns on others", () => {
  const callout = shortcode("callout");
  for (const t of ["note", "tip", "warning", "caution", "important"]) assert.ok(callout.includes(`"${t}"`), `callout lacks type ${t}`);
  assert.match(callout, /warnf "callout shortcode/);
});

test("global anchor and component styles match Gatsby app.style.js without unintended underlines", () => {
  const mainCss = read("assets/css/main.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(mainCss, /\ba\s*\{[^}]*text-decoration:\s*none\b/);
  const globalAnchors = mainCss.match(/\ba(?::hover)?\s*\{[^}]*\}/g)?.join("\n") ?? "";
  assert.doesNotMatch(globalAnchors, /text-decoration:\s*underline\b/);
  const programsCss = read("assets/css/sections/programs.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(programsCss, /text-decoration:\s*underline\b/);
});

test("footer X (Twitter) social icon inverts to white on hover against black footer", () => {
  const mainCss = read("assets/css/main.css");
  assert.match(mainCss, /\.footer-social__twitter:hover[^{]*\{[^}]*filter:\s*grayscale\(0\)\s*invert\(1\)/);
});

test("pricing currency dropdown options set explicit white surface and black text colors", () => {
  const pricingCss = read("assets/css/sections/pricing.css");
  assert.match(pricingCss, /\.pricing-currency select option\s*\{[^}]*background-color:\s*#ffffff;[^}]*color:\s*#000000;/);
  assert.match(pricingCss, /\.pricing-currency select::picker\(select\)\s*\{[^}]*background:\s*#ffffff;[^}]*color:\s*#000000;/);
  assert.doesNotMatch(pricingCss, /\[data-theme="dark"\] \.pricing-currency select option/);
});

test("pricing reviews keep mobile bq-section padding for testimonial card spacing", () => {
  const pricingCss = read("assets/css/sections/pricing.css");
  assert.match(pricingCss, /\.pricing-reviews \.bq-section\s*\{[^}]*padding:\s*30px\b/);
  assert.doesNotMatch(pricingCss, /\.pricing-reviews \.bq-section\s*\{[^}]*padding:\s*0\b/);
});

test("secondary button rest and hover match Gatsby $secondary and caribbeanGreenColor", () => {
  const mainCss = read("assets/css/main.css");
  const rest = /\.btn-secondary[^{]*\{([^}]*)\}/.exec(mainCss);
  assert.ok(rest, "missing .btn-secondary rule in main.css");
  assert.match(rest[1], /background-color:\s*#00b39f/);
  const m = /\.btn-secondary:hover[^}]*\{([^}]*)\}/.exec(mainCss);
  assert.ok(m, "missing .btn-secondary:hover rule in main.css");
  assert.match(m[1], /background-color:\s*var\(--color-brand\)/);
  assert.doesNotMatch(m[1], /var\(--color-active\)/);
});

test("collection and mega-menu cards apply the custom You hover cursor", () => {
  const head = read("layouts/partials/head.html");
  assert.match(head, /images\/home\/features\/cursor\.svg/);
  assert.match(head, /--l5-card-cursor:\s*url\(/);
  assert.match(read("assets/css/layouts.css"), /\.l5-card\s*\{[^}]*cursor:\s*var\(--l5-card-cursor/);
  assert.match(read("assets/css/layouts.css"), /\.l5-card__readmore[\s\S]*?cursor:\s*inherit/);
  assert.match(read("assets/css/sections/resources.css"), /\.rn-card\s*\{[^}]*cursor:\s*var\(--l5-card-cursor/);
  assert.match(read("assets/css/sections/resources.css"), /\.rn-card__readmore[\s\S]*?cursor:\s*inherit/);
  assert.match(read("assets/css/main.css"), /\.mega__post\s*\{[^}]*cursor:\s*var\(--l5-card-cursor/);
});

test("global scrollbar uses app.style.js tokens and members filter shows Select... placeholder when empty", () => {
  const mainCss = read("assets/css/main.css");
  assert.match(mainCss, /::-webkit-scrollbar-thumb\s*\{[^}]*var\(--color-scrollbar\)/);
  assert.match(read("layouts/partials/sections/members/filter.html"), /members-filter__placeholder[\s\S]*Select\.\.\./);
  assert.match(read("assets/js/sections/members.js"), /Select\.\.\./);
});
test("built gallery and Gatsby-style event pagers (HUGO_PUBLIC)", { skip: !process.env.HUGO_PUBLIC }, () => {
  const pub = process.env.HUGO_PUBLIC;
  const html = fs.readFileSync(path.join(pub, "migration/shortcodes/index.html"), "utf8");
  for (const cls of ["blockquote__quote", "blockquote--alt", "inline-quote", "callout--note", "callout--tip",
    "btn btn-primary", "btn btn-secondary", "btn btn-outline", "l5-cta", "playground-cta", "docker-extension-cta",
    "meet-the-maintainer", "chroma"]) {
    assert.ok(html.includes(cls), `gallery lacks ${cls}`);
  }
  assert.ok(fs.existsSync(path.join(pub, "community/events/index.html")), "/community/events/ missing");
});
