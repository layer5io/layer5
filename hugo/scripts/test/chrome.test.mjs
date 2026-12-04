// Tests for the site-chrome tooling (P2-01…P2-04): color-literal gate, contrast checker, href comparison, token flattening.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findColors, templateCss, scan } from '../check-css-colors.mjs';
import { toRgba, contrast, report, parseTokens } from '../check-contrast.mjs';
import { normalize, hrefs, regions, compare } from '../compare-hrefs.mjs';
import { flatten } from '../extract-tokens.mjs';

const tokensCss = readFileSync(new URL('../../assets/css/tokens.css', import.meta.url), 'utf8');

test('findColors flags hex/rgb/hsl but not comments or url(#id)', () => {
  const hits = findColors('a{color:#fff}\n/* #000 */\nb{fill:url(#grad);background:rgba(0,0,0,.5)}\nc{color:hsl(1 2% 3%)}');
  assert.deepEqual(hits.map((h) => [h.line, h.match]), [[1, '#fff'], [3, 'rgba('], [4, 'hsl(']]);
});

test('templateCss reads <style> and style="" and keeps line numbers', () => {
  const [css] = templateCss('<p>\n<div style="color: #abc">');
  assert.equal(findColors(css)[0].line, 2);
});

test('repo CSS outside tokens.css has no color literals', () => {
  assert.deepEqual(scan(), []);
});

test('toRgba resolves var chains, alpha, color-mix', () => {
  const vars = { a: '#ff0000', b: 'var(--a)', c: 'rgb(0 0 255 / 0.5)', d: 'color-mix(in srgb, var(--a) 50%, #0000ff)' };
  assert.deepEqual(toRgba('var(--b)', vars), [255, 0, 0, 1]);
  assert.deepEqual(toRgba('var(--c)', vars), [0, 0, 255, 0.5]);
  assert.deepEqual(toRgba('var(--d)', vars), [127.5, 0, 127.5, 1]);
  assert.equal(Math.round(contrast([0, 0, 0, 1], [255, 255, 255, 1])), 21);
});

test('tokens.css: both themes parse and every non-exception text pair is >= 4.5:1', () => {
  const { light, dark } = parseTokens(tokensCss);
  assert.ok(Object.keys(light).length > 300);
  assert.notEqual(light.body, dark.body);
  for (const name of ['bg', 'surface', 'text', 'muted', 'line', 'accent', 'accent-ink', 'on-accent', 'code-bg', 'code-text', 'focus', 'font', 'mono', 'radius', 'wrap']) {
    assert.ok(light[name], `legacy alias --${name} missing`);
  }
  const bad = report(tokensCss).filter((r) => !r.exception && !(r.ratio >= 4.5));
  assert.deepEqual(bad, []);
});

test('normalize strips origin, trailing slash, entities and fragments', () => {
  assert.equal(normalize('https://layer5.io/blog/'), '/blog');
  assert.equal(normalize('/resources?filter=Case%20Study'), '/resources?filter=Case%20Study');
  assert.equal(normalize('/a/?x=1&amp;y=2#top'), '/a?x=1&y=2');
  assert.equal(normalize('#main'), null);
  assert.equal(normalize('/'), '/');
});

test('regions finds a Gatsby <section> footer and compare reports missing/extra', () => {
  const live = '<style>.footer-head{}</style><header><a href="/a">A</a><a href="/b/">B</a></header><section class="x"><div class="footer-head"></div><a href="https://layer5.io/c">C</a></section></body>';
  const hugo = '<header><a href="/a/">A</a><a href="/z/">Z</a></header><footer><a href="/c/">C</a></footer>';
  assert.match(regions(live).footer, /footer-head/);
  assert.deepEqual([...hrefs(regions(live).footer)], ['/c']);
  const r = compare(live, hugo);
  assert.deepEqual(r.header.missing, ['/b']);
  assert.deepEqual(r.header.extra, ['/z']);
  assert.deepEqual(r.footer.missing, []);
});

test('flatten kebab-cases nested palette paths', () => {
  assert.deepEqual(flatten({ background: { blur: { heavy: 'x' } }, catalogStatus: { community: 'y' }, fn: () => 1 }),
    [['background-blur-heavy', 'x'], ['catalog-status-community', 'y']]);
});
