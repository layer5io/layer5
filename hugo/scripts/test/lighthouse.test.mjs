// Phase 5: Lighthouse CI and page-weight budgets for the Hugo site (lighthouserc.json, hugo-lighthouse.yml).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('lighthouserc.json audits the five pages with error-level budgets', () => {
  const { ci } = JSON.parse(read('lighthouserc.json'));
  assert.equal(ci.collect.staticDistDir, './public');
  const paths = ci.collect.url.map((u) => new URL(u).pathname);
  assert.deepEqual(paths, ['/', '/blog/ai/agentsmd-one-file-to-guide-them-all/', '/cloud-native-management/meshery/integrations/',
    '/projects/sistent/components/button/', '/pricing/']);
  // Brand colors match layer5.io exactly (maintainer decision), and live's #00b39f fails contrast: only the two color audits are
  // skipped; every other accessibility audit still counts toward the 100 budget.
  assert.deepEqual(ci.collect.settings.skipAudits, ['color-contrast', 'link-in-text-block']);
  const [rest, sistent] = ci.assert.assertMatrix;
  const a = rest.assertions;
  assert.ok(new RegExp(rest.matchingUrlPattern).test('http://localhost/pricing/'));
  assert.ok(!new RegExp(rest.matchingUrlPattern).test('http://localhost/projects/sistent/components/button/'));
  assert.deepEqual(a['categories:performance'], ['error', { minScore: 0.95, aggregationMethod: 'median-run' }]);
  assert.equal(a['categories:accessibility'][1].minScore, 1);
  assert.equal(a['categories:best-practices'][1].minScore, 0.95);
  assert.equal(a['categories:seo'][1].minScore, 1);
  for (const v of Object.values(a)) assert.equal(v[0], 'error', 'a broken budget must fail CI');
  // Sistent pages: the React demo bundle was measured and agreed in P1-11, so performance only warns; the rest still fails.
  assert.ok(new RegExp(sistent.matchingUrlPattern).test('http://localhost/projects/sistent/components/button/'));
  assert.equal(sistent.assertions['categories:performance'][0], 'warn');
  for (const k of ['accessibility', 'best-practices', 'seo']) assert.equal(sistent.assertions[`categories:${k}`][0], 'error');
});

test('the Hugo Lighthouse workflow enforces the per-page JS budget and runs lhci with a pinned version', () => {
  const wf = read('../.github/workflows/hugo-lighthouse.yml');
  assert.match(wf, /js-budget\.mjs --public public --max-page 51200/);
  assert.match(wf, /LHCI_VERSION: "\d+\.\d+\.\d+"/);
  assert.match(wf, /lhci\/cli@\$\{LHCI_VERSION\}" assert --config=lighthouserc\.json/);
});

test('migration.json records Gatsby and Hugo Lighthouse scores for the same pages', () => {
  const { lighthouse } = JSON.parse(read('data/migration.json'));
  assert.match(lighthouse.measured, /^\d{4}-\d{2}-\d{2}$/);
  const pages = Object.keys(lighthouse.hugo.pages);
  assert.equal(pages.length, 5);
  assert.deepEqual(Object.keys(lighthouse.gatsby.pages), pages);
  for (const side of ['gatsby', 'hugo']) {
    for (const p of pages) {
      for (const k of ['performance', 'accessibility', 'best-practices', 'seo']) {
        const v = lighthouse[side].pages[p][k];
        assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `${side} ${p} ${k}: ${v}`);
      }
    }
  }
});
