// Links stay on the current host (local server, PR preview under /hugo-preview/pr-N/, production):
// scripts/check-base-path.mjs and the template helpers it relies on.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapes } from '../check-base-path.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = '/hugo-preview/pr-1/';
const page = new URL(`${base}blog/post/`, 'https://preview.test');

test('escapes: root paths, ../ above the base and same-site absolute anchors leave the preview', () => {
  const html = `<a href="/pricing">x</a><a href="${base}pricing/">ok</a><a href="../x/">ok</a><a href="../../../x">bad</a>
    <a href="https://layer5.io/blog/">abs</a><a href="https://cloud.layer5.io/">ok</a><img src="${base}images/a.svg"><a href="#top">ok</a><a href="mailto:a@b.c">ok</a>`;
  assert.deepEqual(escapes(html, page, base), ['https://layer5.io/blog/', '/pricing', '../../../x']);
});

test('templates never call relURL directly (it drops the base path for "/…" inputs)', () => {
  const hits = [];
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) { walk(p); return; }
    if (!p.endsWith('.html') || p.includes('/functions/')) return;
    const src = fs.readFileSync(path.join(root, p), 'utf8').replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, '');
    if (/\|\s*relURL\b|\(relURL\s/.test(src)) hits.push(p);
  });
  walk('layouts');
  assert.deepEqual(hits, [], 'use partial "functions/rel.html" (or functions/href.html) instead of relURL');
});

test('href helper: same-site absolute → root path, idempotent under a base path', () => {
  const src = fs.readFileSync(path.join(root, 'layouts/partials/functions/href.html'), 'utf8');
  assert.match(src, /layer5\\\.io/);
  assert.match(src, /site\.Home\.RelPermalink/);
  assert.match(src, /strings\.HasPrefix \$u \$base/);
});
