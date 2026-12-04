#!/usr/bin/env node
// P2-01 gate: color literals (hex, rgb[a](), hsl[a]()) may only appear in assets/css/tokens.css.
// Everything else uses var(--…). Scans assets/css/**/*.css plus <style> blocks / style="" in layouts.
// Usage (from hugo/): node scripts/check-css-colors.mjs   → exit 1 and list offenders.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HUGO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED = new Set(['assets/css/tokens.css']);
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g;

/** Return [{line, match}] for every color literal in CSS text (comments ignored). */
export function findColors(css) {
  const hits = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  clean.split('\n').forEach((text, i) => {
    for (const m of text.matchAll(COLOR)) {
      // `url(#id)` and `href="#id"` are fragment references, not colors.
      if (m[0][0] === '#' && /(?:url\(\s*|href=["']?)$/.test(text.slice(0, m.index))) continue;
      hits.push({ line: i + 1, match: m[0] });
    }
  });
  return hits;
}

/** CSS that templates can carry: <style> blocks and style="" attributes. */
export function templateCss(html) {
  const parts = [];
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) parts.push([m.index, m[1]]);
  for (const m of html.matchAll(/\sstyle="([^"]*)"/g)) parts.push([m.index, m[1]]);
  // Keep line numbers: pad each fragment with the newlines that precede it.
  return parts.map(([at, css]) => '\n'.repeat(html.slice(0, at).split('\n').length - 1) + css);
}

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

export function scan(root = HUGO) {
  const out = [];
  for (const file of walk(join(root, 'assets/css')).filter((f) => f.endsWith('.css'))) {
    const rel = relative(root, file);
    if (ALLOWED.has(rel)) continue;
    for (const h of findColors(readFileSync(file, 'utf8'))) out.push({ file: rel, ...h });
  }
  for (const file of walk(join(root, 'layouts')).filter((f) => f.endsWith('.html'))) {
    const rel = relative(root, file);
    for (const css of templateCss(readFileSync(file, 'utf8'))) {
      for (const h of findColors(css)) out.push({ file: rel, ...h });
    }
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hits = scan();
  for (const h of hits) console.error(`${h.file}:${h.line}  ${h.match}  → move it to assets/css/tokens.css and use var(--…)`);
  if (hits.length) process.exit(1);
  console.log('check-css-colors: no color literals outside tokens.css');
}
