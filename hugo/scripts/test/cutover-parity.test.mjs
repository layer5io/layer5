import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  extractAnchorHrefs,
  classifyHref,
  buildHugoIndex,
  resolveInHugo,
  runParity,
  formatMarkdownSummary,
} from '../cutover-parity.mjs';

test('extractAnchorHrefs and classifyHref detect trailing-slash, case, query-string, and external links', () => {
  const html = `
    <a href="/blog/post">no slash</a>
    <a href="/Blog/Post/?utm=1#top">upper+query</a>
    <a href="https://layer5.io/learn/">abs internal</a>
    <a href="https://example.com/docs#sec">ext</a>
    <a href="#local">hash</a>
    <a href="mailto:test@layer5.io">mail</a>
  `;
  const hrefs = extractAnchorHrefs(html);
  assert.equal(hrefs.length, 6);

  const c0 = classifyHref(hrefs[0]);
  assert.equal(c0.kind, 'internal');
  assert.equal(c0.hasTrailingSlash, false);
  assert.equal(c0.normPath, '/blog/post/');

  const c1 = classifyHref(hrefs[1]);
  assert.equal(c1.kind, 'internal');
  assert.equal(c1.hasUppercase, true);
  assert.equal(c1.query, '?utm=1');
  assert.equal(c1.normPath, '/Blog/Post/');

  const c2 = classifyHref(hrefs[2]);
  assert.equal(c2.kind, 'internal');
  assert.equal(c2.normPath, '/learn/');

  const c3 = classifyHref(hrefs[3]);
  assert.equal(c3.kind, 'external');
  assert.equal(c3.raw, 'https://example.com/docs');

  assert.equal(classifyHref(hrefs[4]).kind, 'skip');
  assert.equal(classifyHref(hrefs[5]).kind, 'skip');
});

test('runParity compares Gatsby and Hugo public directories accurately', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cutover-parity-'));
  try {
    const gPub = path.join(tmp, 'gatsby');
    const hPub = path.join(tmp, 'hugo');
    fs.mkdirSync(path.join(gPub, 'blog/a'), { recursive: true });
    fs.mkdirSync(path.join(gPub, 'old'), { recursive: true });
    fs.mkdirSync(path.join(hPub, 'blog/a'), { recursive: true });
    fs.mkdirSync(path.join(hPub, 'old'), { recursive: true });
    fs.mkdirSync(path.join(hPub, 'new-page'), { recursive: true });

    fs.writeFileSync(path.join(gPub, 'sitemap-0.xml'), '<urlset><url><loc>https://layer5.io/blog/a/</loc></url><url><loc>https://layer5.io/old/</loc></url></urlset>');
    fs.writeFileSync(path.join(gPub, 'index.html'), '<a href="/blog/a">a</a><a href="/missing/?x=1">m</a>');
    fs.writeFileSync(path.join(gPub, 'blog/a/index.html'), '<h1>A</h1>');
    fs.writeFileSync(path.join(gPub, 'old/index.html'), '<h1>Old</h1>');

    fs.writeFileSync(path.join(hPub, 'sitemap-0.xml'), '<urlset><url><loc>https://layer5.io/blog/a/</loc></url><url><loc>https://layer5.io/new-page/</loc></url></urlset>');
    fs.writeFileSync(path.join(hPub, 'index.html'), '<h1>Home</h1>');
    fs.writeFileSync(path.join(hPub, 'blog/a/index.html'), '<h1>A</h1>');
    fs.writeFileSync(path.join(hPub, 'old/index.html'), '<meta http-equiv="refresh" content="0; url=/blog/a/">');
    fs.writeFileSync(path.join(hPub, 'new-page/index.html'), '<h1>New</h1>');

    const r = await runParity({ gatsbyPublic: gPub, hugoPublic: hPub });
    assert.equal(r.urlParity.ok200, 2); // / and /blog/a/
    assert.equal(r.urlParity.redirect, 1); // /old/
    assert.deepEqual(r.urlParity.missing, []);
    assert.deepEqual(r.urlParity.extraInHugoSitemap, ['/new-page/']);
    assert.equal(r.internalLinks.broken.length, 1);
    assert.equal(r.internalLinks.broken[0].normPath, '/missing/');
    assert.equal(r.internalLinks.trailingSlashVariants.length, 1);
    assert.equal(r.internalLinks.queryStringLinks.length, 1);

    const idx = buildHugoIndex(hPub);
    assert.equal(resolveInHugo(hPub, idx, '/Blog/A/').status, 'case-mismatch');
    assert.match(formatMarkdownSummary(r), /# Cutover Parity Summary/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
