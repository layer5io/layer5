import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, norm } from '../verify-urls.mjs';

const xml = (...u) => `<urlset>${u.map((x) => `<url><loc>${x}</loc></url>`).join('')}</urlset>`;

test('norm: strips origin/query, adds trailing slash, keeps file URLs', () => {
  assert.equal(norm('https://layer5.io/blog/a?x=1#y'), '/blog/a/');
  assert.equal(norm('/feed.xml'), '/feed.xml');
  assert.equal(norm('/manifest.webmanifest'), '/manifest.webmanifest');
  assert.equal(norm('/docs/v1.2'), '/docs/v1.2/');
});

test('missing vs redirected vs added', () => {
  const r = compare({
    oldXml: xml('https://layer5.io/', 'https://layer5.io/blog/a', 'https://layer5.io/old', 'https://layer5.io/lost'),
    newXml: xml('https://layer5.io/', 'https://layer5.io/blog/a/', 'https://layer5.io/new/'),
    redirectsTxt: '# comment\n/old /new/ 301\n',
  });
  assert.deepEqual(r.missing, ['/lost/']);
  assert.deepEqual(r.redirected, ['/old/']);
  assert.deepEqual(r.added, ['/new/']);
});

test('ignore pattern skips matching URLs', () => {
  const r = compare({ oldXml: xml('https://layer5.io/404'), newXml: xml(), ignore: /^\/404/ });
  assert.equal(r.missing.length, 0);
});

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isAliasStub, lookup, parseAllow, allowedBy, verifyInventory, collectionOf } from '../verify-urls.mjs';

const gatsbyStub = `<meta http-equiv="refresh" content="0; URL='/learn/service-mesh-books'" /><link rel="canonical" href="https://layer5.io/learn/service-mesh-books" />`;

test('isAliasStub: Gatsby meta-redirect and Hugo alias stubs, not normal pages', () => {
  assert.ok(isAliasStub(gatsbyStub));
  assert.ok(isAliasStub('<!doctype html><html><head><meta http-equiv=refresh content="0; url=/a/"></head></html>'));
  assert.ok(isAliasStub("<META HTTP-EQUIV='Refresh' CONTENT='0; URL=/a/'>"));
  assert.ok(!isAliasStub('<!doctype html><html><head><meta charset="utf-8"><title>Refresh your browser</title></head></html>'));
});

test('lookup: page, alias stub, file URL and missing in a built dir', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-urls-'));
  const put = (rel, body) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), body); };
  put('index.html', '<html><body>home</body></html>');
  put('company/about/index.html', '<html><body>about</body></html>');
  put('books/index.html', gatsbyStub);
  put('blog/feed.xml', '<rss/>');
  assert.equal(lookup(dir, '/'), 'page');
  assert.equal(lookup(dir, '/company/about/'), 'page');
  assert.equal(lookup(dir, '/books/'), 'alias');
  assert.equal(lookup(dir, '/blog/feed.xml'), 'page');
  assert.equal(lookup(dir, '/company/'), null);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('allow-list: exact paths and prefixes; catch-all is rejected', () => {
  const allow = parseAllow('# comment\n/company/about\n/community/members/*   # P3 members\n\n');
  assert.equal(allowedBy(allow, '/company/about/').raw, '/company/about');
  assert.equal(allowedBy(allow, '/community/members/lee/').raw, '/community/members/*');
  assert.equal(allowedBy(allow, '/company/brand/'), undefined);
  assert.throws(() => parseAllow('/*\n'), /catch-all/);
});

test('verifyInventory: fails only on missing URLs outside the allow-list, reports stale entries', () => {
  const urls = [
    { url: '/', sources: ['sitemap'] },
    { url: '/books/', sources: ['redirects.yaml'] },
    { url: '/community/members/lee/', sources: ['sitemap'] },
    { url: '/company/brand/', sources: ['sitemap'] },
  ];
  const has = (u) => ({ '/': 'page', '/books/': 'alias' })[u] || null;
  const r = verifyInventory({ urls, has, allow: parseAllow('/community/members/*\n/company/about/\n') });
  assert.deepEqual(r.missing, ['/company/brand/']);
  assert.deepEqual(r.allowed, ['/community/members/lee/']);
  assert.deepEqual(r.stale, ['/company/about/']);
  assert.equal(r.groups.members.allowed, 1);
  assert.equal(r.groups.redirects.alias, 1);
  assert.equal(r.groups.pages.missing, 1);
});

test('collectionOf: longest prefix wins', () => {
  assert.equal(collectionOf('/blog/tag/kanvas/'), 'blog-tags');
  assert.equal(collectionOf('/blog/meshery/x/'), 'blog');
  assert.equal(collectionOf('/cloud-native-management/meshery/integrations/aws/'), 'integrations');
  assert.equal(collectionOf('/cloud-native-management/meshery/'), 'pages');
  assert.equal(collectionOf('/books/', ['redirects.yaml']), 'redirects');
});
