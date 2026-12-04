import test from 'node:test';
import assert from 'node:assert/strict';
import { internalRefs, checkLinks } from '../check-links.mjs';
import { parseAllow } from '../verify-urls.mjs';

test('internalRefs: root-relative only, normalized, query/hash dropped', () => {
  const html = '<a href="/blog/a?x=1#t">a</a> <img src="/img/x.webp"> <a href="https://x.io/">e</a> <a href="//cdn.x/y">p</a> <a href="#top">t</a>';
  assert.deepEqual(internalRefs(html), ['/blog/a/', '/img/x.webp']);
});

test('checkLinks: built targets pass, live+allow-listed are pending, the rest are broken', () => {
  const pages = [['/index.html', '<a href="/ok/"></a><a href="/pricing"></a><a href="/blog/typo/"></a><a href="/nope/"></a>']];
  const r = checkLinks({
    pages,
    has: (u) => (u === '/ok/' ? 'page' : null),
    allow: parseAllow('/pricing/\n/blog/*\n'),
    live: new Set(['/pricing/']),
  });
  assert.equal(r.refs, 4);
  assert.deepEqual([...r.pending.keys()], ['/pricing/']);
  assert.deepEqual([...r.broken.keys()].sort(), ['/blog/typo/', '/nope/']);
});

test('checkLinks: without an inventory the allow-list alone decides pending', () => {
  const r = checkLinks({ pages: [['/a.html', '<a href="/blog/x/"></a>']], has: () => null, allow: parseAllow('/blog/*') });
  assert.equal(r.pending.size, 1);
  assert.equal(r.broken.size, 0);
});
