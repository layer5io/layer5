// Site header and mega-menu (Phase 5 header parity): static checks on data/nav.yaml, the nav partials and the header
// script. Set HUGO_PUBLIC=<dir> (a built site) to also check the rendered header on the home page.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
// Just enough of data/nav.yaml for these checks, with no YAML package (CI runs the tests before `npm ci`):
// each top-level menu's name, whether it has items, its aside type and the aside's flow-mapping cards.
function readNav(text) {
  const body = text.slice(text.indexOf("\nmenus:\n"));
  const blocks = body.split(/\n {2}- name: /).slice(1).map((b) => b.split(/\n(?=\S)/)[0]);
  const field = (src, k) => /^\s*([^,}]+)/.exec(src.split(`${k}:`)[1] ?? "")?.[1].trim().replace(/^"|"$/g, "");
  return {
    menus: blocks.map((b) => {
      const name = b.split("\n")[0].trim();
      const asideSrc = /\n {4}aside:(.*(?:\n {6,}.*)*)/.exec(b)?.[1];
      const aside = asideSrc && {
        type: /type: (\w+)/.exec(asideSrc)?.[1],
        cards: [...asideSrc.matchAll(/^\s*- \{(.*)\}\s*$/gm)].map(([, c]) => ({
          title: /title: "([^"]*)"/.exec(c)?.[1] ?? field(c, "title"), path: field(c, "path"), image: field(c, "image"), dark: field(c, "dark"),
        })),
      };
      return { name, items: /\n {4}items:/.test(b) ? true : undefined, aside };
    }),
  };
}
const nav = readNav(read("data/nav.yaml"));

test("top-level menus match live (menu-items.js) in order, and only Integrations has no panel", () => {
  assert.deepEqual(nav.menus.map((m) => m.name), ["Solutions", "Products", "Integrations", "Community", "Resources"]);
  for (const m of nav.menus) assert.equal(Boolean(m.items), m.name !== "Integrations", m.name);
});

test("every panel has a valid aside, and the images it names exist locally", () => {
  const types = { Solutions: "kanvas", Products: "cards", Community: "events", Resources: "posts" };
  for (const m of nav.menus.filter((x) => x.items)) {
    assert.equal(m.aside?.type, types[m.name], `${m.name} aside`);
    for (const c of m.aside.cards || []) {
      assert.ok(c.title && c.path, `${m.name} card needs title and path`);
      for (const img of [c.image, c.dark].filter(Boolean)) assert.ok(fs.existsSync(path.join(root, "assets/images", img)), `missing assets/images/${img}`);
      assert.doesNotMatch(c.image, /^https?:/, "no external images");
    }
  }
  for (const part of ["service-interface", "ingress-gateway", "kubernetes", "pod", "prometheus"]) {
    for (const t of ["light", "dark"]) assert.ok(fs.existsSync(path.join(root, `assets/images/nav/kanvas-card/${part}-${t}.svg`)), `${part}-${t}.svg`);
  }
});

test("the Kanvas diagram parts invert their labels per theme (KanvasCard.js whiteToBlack)", () => {
  for (const part of ["service-interface", "ingress-gateway", "pod", "prometheus"]) {
    const light = read(`assets/images/nav/kanvas-card/${part}-light.svg`), dark = read(`assets/images/nav/kanvas-card/${part}-dark.svg`);
    assert.match(light, /\.colorMode1\s*{\s*fill:\s*#000/, `${part} light labels are black`);
    assert.match(dark, /\.colorMode1\s*{\s*fill:\s*#fff/i, `${part} dark labels are white`);
  }
});

test("panel cards use the Gatsby selection rules (featured posts, newest events)", () => {
  const src = read("layouts/partials/nav/aside.html");
  assert.match(src, /"Section" "blog"\) "Params\.featured" true\)\.ByDate\.Reverse/);
  assert.match(src, /"Section" "events"\) "Params\.published" "ne" false\)\.ByDate\.Reverse/);
  assert.match(src, /first 2/);
  assert.doesNotMatch(src, /\brelURL\b|absURL/, "links go through functions/href.html");
  assert.match(read("layouts/partials/header.html"), /partialCached "nav\/aside\.html" \$menu \$menu\.name/);
});

test("header script: disclosure buttons carry aria-expanded, Escape returns focus, touch taps open panels", () => {
  const js = read("assets/js/main.js");
  assert.match(js, /btn\.setAttribute\(['"]aria-expanded['"]/);
  assert.match(js, /(?:e|event)\.key !== ['"]Escape['"][\s\S]*?btn\.focus\(\)/);
  assert.match(js, /pointerType !== ['"]mouse['"][\s\S]*?touch && desktop\.matches && !isOpen\(\)/);
  const header = read("layouts/partials/header.html");
  assert.match(header, /data-menu-toggle aria-haspopup="true" aria-expanded="false" aria-controls="\{\{ \$panelId \}\}"/);
  assert.match(header, /class="mega" id="\{\{ \$panelId \}\}" data-menu-panel hidden/);
});

test("rendered header (HUGO_PUBLIC): panels, cards and thumbnails", { skip: !process.env.HUGO_PUBLIC }, () => {
  const html = fs.readFileSync(path.join(process.env.HUGO_PUBLIC, "index.html"), "utf8");
  const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
  const ids = [...header.matchAll(/aria-controls="?(nav-menu-[^"\s>]+)/g)].map((m) => m[1]);
  assert.equal(ids.length, 4);
  for (const id of ids) assert.match(header, new RegExp(`id="?${id}[\\s">]`));
  assert.equal((header.match(/class="?mega__post[\s">]/g) || []).length, 6, "Products, Community and Resources show two cards each");
  assert.equal((header.match(/class="mega__aside mega__kanvas"/g) || []).length, 1);
  for (const img of header.matchAll(/<img [^>]*>/g)) {
    assert.match(img[0], /alt(?:=""|[\s>])/, "card images are decorative (the link text names the card)");
    assert.match(img[0], /loading="?lazy/, "panel images load only when a panel opens");
    assert.doesNotMatch(img[0], /src="?https?:/, "local images only");
  }
  assert.doesNotMatch(header, />Migration<\/a>/, "Migration link is not rendered in header");
});

test("navigation decisions (#8663): Migration link removed and mobile Playground points to play.meshery.io", () => {
  const navYaml = read("data/nav.yaml");
  const header = read("layouts/partials/header.html");
  assert.doesNotMatch(navYaml, /^dev_only:/m);
  assert.doesNotMatch(navYaml, /\bMigration\b/);
  assert.doesNotMatch(header, /dev_only/);
  assert.match(navYaml, /Playground,\s*path:\s*"https:\/\/playground\.meshery\.io",\s*mobile_path:\s*"https:\/\/play\.meshery\.io"/);
  assert.match(header, /\.mobile_path \| default \.path/);
});

test("Community mega menu event thumbnails contain banners without cropping (#8962)", () => {
  const aside = read("layouts/partials/nav/aside.html");
  assert.match(aside, /mega__thumb--event/);
  const mainCss = read("assets/css/main.css");
  assert.match(mainCss, /\.mega__thumb img\s*\{[^}]*object-fit:\s*cover/);
  assert.match(mainCss, /\.mega__thumb--event img\s*\{[^}]*object-fit:\s*contain;[^}]*object-position:\s*center/);
  if (process.env.HUGO_PUBLIC) {
    const html = fs.readFileSync(path.join(process.env.HUGO_PUBLIC, "index.html"), "utf8");
    const commStart = html.indexOf("id=\"nav-menu-community\"") !== -1
      ? html.indexOf("id=\"nav-menu-community\"")
      : html.indexOf("id=nav-menu-community");
    const resStart = html.indexOf("id=\"nav-menu-resources\"") !== -1
      ? html.indexOf("id=\"nav-menu-resources\"")
      : html.indexOf("id=nav-menu-resources");
    assert.ok(commStart !== -1 && resStart !== -1 && commStart < resStart);
    const commPanel = html.slice(commStart, resStart);
    const cardCount = (commPanel.match(/class="?mega__post[\s">]/g) || []).length;
    assert.ok(cardCount >= 1, "expected at least one Community mega menu card");
    assert.equal((commPanel.match(/mega__thumb--event/g) || []).length, cardCount);
  }
});
