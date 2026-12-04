import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { internalRefs, checkLinks } from '../check-links.mjs';
import { readAllowList } from '../verify-urls.mjs';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '../check-links.mjs');

test('internalRefs: root-relative only, normalized, query/hash dropped, unquoted (minified) values read', () => {
  const html = '<a href="/blog/a?x=1#t">a</a> <img src="/img/x.webp"> <a href="https://x.io/">e</a> <a href="//cdn.x/y">p</a> <a href="#top">t</a> <a href=/pricing>m</a>';
  assert.deepEqual(internalRefs(html), ['/blog/a/', '/img/x.webp', '/pricing/']);
});

test('internalRefs: absolute layer5.io links are internal, other hosts are not', () => {
  const html = '<a href="https://layer5.io/learn/academy">a</a> <a href="https://layer5.io">h</a> <a href="https://www.layer5.io/pricing#x">w</a> <a href="https://layer5.io.evil/x">e</a> <a href="https://cloud.layer5.io/x">c</a>';
  assert.deepEqual(internalRefs(html), ['/learn/academy/', '/', '/pricing/']);
});

test('checkLinks: built targets pass, live URLs in allow-listed collections are pending, the rest are broken', () => {
  const pages = [['/index.html', '<a href="/ok/"></a><a href="/blog/live/"></a><a href="/blog/typo/"></a><a href="/community/members/x/"></a>']];
  const r = checkLinks({
    pages,
    has: (u) => (u === '/ok/' ? 'page' : null),
    allow: readAllowList('blog\n'),
    live: new Set(['/blog/live/', '/community/members/x/']),
  });
  assert.equal(r.refs, 4);
  assert.deepEqual([...r.pending.keys()], ['/blog/live/']);
  assert.deepEqual([...r.broken.keys()].sort(), ['/blog/typo/', '/community/members/x/']); // members is not allow-listed
});

test('checkLinks: without an inventory the allow-list alone decides pending', () => {
  const r = checkLinks({ pages: [['/a.html', '<a href="/blog/x/"></a><a href="/nope/"></a>']], has: () => null, allow: readAllowList('blog') });
  assert.deepEqual([...r.pending.keys()], ['/blog/x/']);
  assert.deepEqual([...r.broken.keys()], ['/nope/']);
});

test('CLI: pages, alias stubs and files resolve; a broken link exits 1', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'l5-links-'));
  const pub = path.join(dir, 'public');
  const put = (p, s) => { fs.mkdirSync(path.dirname(path.join(pub, p)), { recursive: true }); fs.writeFileSync(path.join(pub, p), s); };
  put('index.html', '<a href="/a/">a</a><a href=/old>o</a><link href="/site.webmanifest"><a href="/blog/soon/">s</a>');
  put('a/index.html', '<p>a</p>');
  put('old/index.html', '<meta http-equiv=refresh content="0; url=/a/">');
  put('site.webmanifest', '{}');
  const allow = path.join(dir, 'allow');
  fs.writeFileSync(allow, 'blog\n');
  const ok = execFileSync(process.execPath, [script, '--public', pub, '--allow', allow], { encoding: 'utf8' });
  assert.match(ok, /pending \(live, not migrated yet\): 1 {2}BROKEN: 0/);
  put('a/index.html', '<a href="/missing/">m</a>');
  assert.throws(() => execFileSync(process.execPath, [script, '--public', pub, '--allow', allow], { stdio: 'pipe', encoding: 'utf8' }),
    (e) => e.status === 1 && /\/missing\/ {2}\(1 page, e\.g\. \/a\/index\.html\)/.test(e.stdout));
});
