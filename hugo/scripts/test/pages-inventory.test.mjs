import test from 'node:test';
import assert from 'node:assert/strict';
import { routeOf, issueOf, specifiers } from '../pages-inventory.mjs';

test('routeOf: Gatsby file-system routes with trailing slash', () => {
  assert.equal(routeOf('index.js'), '/');
  assert.equal(routeOf('company/about.js'), '/company/about/');
  assert.equal(routeOf('pricing/index.js'), '/pricing/');
  assert.equal(routeOf('404.js'), '/404/');
});

test('issueOf: longest prefix wins; "/" only matches home', () => {
  assert.equal(issueOf('/').issue, 'P3-11');
  assert.equal(issueOf('/company/legal/privacy/').issue, 'P3-10');
  assert.equal(issueOf('/community/calendar/').issue, 'P3-12');
  assert.equal(issueOf('/projects/sistent/').issue, 'P3-13');
  assert.equal(issueOf('/nope/').issue, '');
});

test('specifiers: static, dynamic (loadable) and require imports', () => {
  const s = specifiers('import A from "../a";\nconst B = loadable(() => import("../b"));\nimport "./c.css";\nconst d = require(\'./d\');');
  assert.deepEqual(s, ['../a', '../b', './c.css', './d']);
});
