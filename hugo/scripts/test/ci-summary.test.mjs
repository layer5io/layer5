import test from 'node:test';
import assert from 'node:assert/strict';
import { collect, report } from '../ci-summary.mjs';

const time = (wall, kb) => `\tElapsed (wall clock) time (h:mm:ss or m:ss): ${wall}\n\tMaximum resident set size (kbytes): ${kb}\n\tExit status: 0\n`;

test('collect: GNU time -v → seconds, MB, exit status', () => {
  const m = collect({ name: 'gatsby', timeText: time('18:02.50', 9437184) });
  assert.deepEqual([m.build_seconds, m.peak_rss_mb, m.exit_status, m.memory_method], [1082.5, 9216, 0, 'gnu-time-max-rss']);
});

test('report: Gatsby first, then Hugo cold/warm, with ratio line', () => {
  const md = report([
    collect({ name: 'hugo-warm', timeText: time('0:01.00', 204800) }),
    collect({ name: 'hugo-cold', timeText: time('0:02.00', 307200) }),
    collect({ name: 'gatsby', timeText: time('20:00.00', 10485760) }),
  ]);
  const rows = md.split('\n').filter((l) => /^\| (gatsby|hugo)/.test(l)).map((l) => l.split('|')[1].trim());
  assert.deepEqual(rows, ['gatsby', 'hugo-cold', 'hugo-warm']);
  assert.match(md, /\| gatsby \| 20 min 0 s \| 10\.0 GB \|/);
  assert.match(md, /600× faster/);
});

test('report: says how to get a Gatsby baseline when there is none', () => {
  assert.match(report([collect({ name: 'hugo-cold', timeText: time('0:02.00', 307200) })]), /gatsby_baseline: true/);
});
