// Content shortcodes, image partial and page shells (P2-05/P2-06/P2-07): static checks that need no Hugo build.
// The rendered gallery is checked by the CI build (`make test` builds the site); set HUGO_PUBLIC=<dir> to also check it here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const shortcode = (n) => read(`layouts/shortcodes/${n}.html`);
// Hugo: a shortcode whose template reads .Inner must be closed (or self-closed with />); one that does not must NOT be closed.
const readsInner = (src) => /\.Inner\b/.test(src.replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, ''));

test('copy button strips a leading "$ " on each line and trailing blank lines', () => {
  const src = read('assets/js/content.js');
  const m = /const copyText = (\(text\) => [^\n]+);/.exec(src);
  assert.ok(m, 'copyText not found in content.js');
  const copyText = new Function(`return ${m[1]}`)();
  assert.equal(copyText('$ mesheryctl system start\n$ mesheryctl system check\n\n'), 'mesheryctl system start\nmesheryctl system check');
  assert.equal(copyText('echo "$ not a prompt"\n  $ indented stays'), 'echo "$ not a prompt"\n  $ indented stays');
  assert.equal(copyText('$no-space stays'), '$no-space stays');
});

test('every shortcode in data/migration.json exists, except ones still open', () => {
  const { shortcodes } = JSON.parse(read('data/migration.json'));
  for (const s of shortcodes) {
    if (/^open/.test(s.status) || s.name === 'fenced code') continue;
    const file = s.name.split(' ')[0]; // "blockquote variant=alt" → blockquote.html
    assert.ok(fs.existsSync(path.join(root, `layouts/shortcodes/${file}.html`)), `missing layouts/shortcodes/${file}.html`);
  }
});

test('paired shortcodes read .Inner; parameter-only ones do not (converter must close exactly the former)', () => {
  for (const n of ['blockquote', 'callout', 'meet-the-maintainer']) assert.ok(readsInner(shortcode(n)), `${n} should read .Inner`);
  for (const n of ['button', 'cta-fullwidth', 'playground-cta', 'docker-extension-cta']) assert.ok(!readsInner(shortcode(n)), `${n} must not read .Inner`);
});

test('component and shell CSS use tokens only (no color literals outside tokens.css)', () => {
  for (const f of ['assets/css/components.css', 'assets/css/layouts.css']) {
    const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    const hit = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i.exec(css);
    assert.equal(hit, null, `${f} has a color literal: ${hit?.[0]}`);
  }
});

test('image partial fails the build without alt unless decorative', () => {
  const src = read('layouts/partials/image.html');
  assert.match(src, /if not \(or \.alt \.decorative\)/);
  assert.match(src, /errorf "image\.html: alt is required/);
});

test('blockquote variants and callout types match the React components', () => {
  const bq = shortcode('blockquote');
  for (const v of ['"alt"', '"inline"', 'l5-bq--default']) assert.ok(bq.includes(v), `blockquote lacks ${v}`);
  const callout = shortcode('callout');
  for (const t of ['note', 'tip', 'warning', 'caution', 'important']) assert.ok(callout.includes(`"${t}"`), `callout lacks type ${t}`);
});

test('built gallery and Gatsby-style event pagers (HUGO_PUBLIC)', { skip: !process.env.HUGO_PUBLIC }, () => {
  const pub = process.env.HUGO_PUBLIC;
  const html = fs.readFileSync(path.join(pub, 'migration/shortcodes/index.html'), 'utf8');
  for (const cls of ['l5-bq--default', 'l5-bq--alt', 'l5-bq--inline', 'l5-bq--only-quote', 'pull-right',
    'l5-callout--note', 'l5-callout--tip', 'l5-callout--warning', 'l5-callout--caution', 'l5-callout--important',
    'l5-btn--default', 'l5-btn--primary', 'l5-btn--secondary', 'l5-btn--outlined',
    'l5-cta', 'l5-playground-cta', 'l5-docker-cta', 'l5-mtm', 'class="chroma"']) {
    assert.ok(html.includes(cls), `gallery lacks ${cls}`);
  }
  assert.ok(fs.existsSync(path.join(pub, 'community/events/index.html')), '/community/events/ missing');
});
