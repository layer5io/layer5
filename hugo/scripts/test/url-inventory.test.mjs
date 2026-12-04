import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRedirectsYaml, parseRedirectFrom, loadSitemap, Inventory } from '../url-inventory.mjs';

test('parseRedirectsYaml: fromPath/toPath pairs', () => {
  const r = parseRedirectsYaml('redirects:\n  - fromPath: "/books"\n    toPath: "/learn/service-mesh-books"\n    isPermanent: true\n  - fromPath: /labs\n    toPath: /learn/kanvas-labs\n');
  assert.deepEqual(r, [{ from: '/books', to: '/learn/service-mesh-books' }, { from: '/labs', to: '/learn/kanvas-labs' }]);
});

test('parseRedirectFrom: block list, inline list, scalar, none', () => {
  assert.deepEqual(parseRedirectFrom('---\ntitle: x\nredirect_from:\n - /a/\n - "/b"\nauthor: y\n---\nbody'), ['/a/', '/b']);
  assert.deepEqual(parseRedirectFrom('---\nredirect_from: [/a, "/b/"]\n---\n'), ['/a', '/b/']);
  assert.deepEqual(parseRedirectFrom('---\nredirect_from: /a\n---\n'), ['/a']);
  assert.deepEqual(parseRedirectFrom('---\ntitle: x\n---\nredirect_from:\n - /not-front-matter'), []);
});

test('loadSitemap: follows a sitemap index', async () => {
  const pages = {
    'https://x/sitemap-index.xml': '<sitemapindex><sitemap><loc>https://x/sitemap-0.xml</loc></sitemap></sitemapindex>',
    'https://x/sitemap-0.xml': '<urlset><url><loc>https://x/a</loc></url></urlset>',
  };
  const xml = await loadSitemap('https://x/sitemap-index.xml', async (u) => pages[u]);
  assert.match(xml, /https:\/\/x\/a/);
});

test('Inventory: one row per normalized URL, all sources kept', () => {
  const inv = new Inventory();
  inv.add('https://layer5.io/books', 'sitemap');
  inv.add('/books/', 'redirects.yaml', { redirect_to: '/learn/service-mesh-books/' });
  inv.add('/a', 'gatsby-public');
  const j = inv.toJSON();
  assert.equal(j.total, 2);
  assert.deepEqual(j.urls[1], { url: '/books/', sources: ['sitemap', 'redirects.yaml'], redirect_to: '/learn/service-mesh-books/' });
  assert.deepEqual(j.bySource, { sitemap: 1, 'redirects.yaml': 1, 'gatsby-public': 1 });
});

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { publicUrls } from '../url-inventory.mjs';

test('publicUrls: every index.html is a URL; Gatsby internals are skipped', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gatsby-public-'));
  for (const rel of ['index.html', 'company/about/index.html', 'page-data/x/index.html', '__lite__/index.html', 'books/index.html', 'app.js']) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), '');
  }
  assert.deepEqual(publicUrls(dir).sort(), ['/', '/books/', '/company/about/']);
  fs.rmSync(dir, { recursive: true, force: true });
});
