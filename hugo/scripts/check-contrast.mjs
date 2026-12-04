#!/usr/bin/env node
// P2-01 gate: WCAG 2.1 contrast of text-on-background token pairs, light and dark, read from tokens.css.
// Resolves var() chains, rgba alpha (composited over the background) and color-mix(in srgb, …).
// Usage (from hugo/): node scripts/check-contrast.mjs   → table; exit 1 if a non-exception pair < 4.5:1.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HUGO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// [text, background, note]. Pairs that copy a live-site value that fails AA are listed in EXCEPTIONS:
// they are reported, not enforced, until maintainers decide to diverge from the live site (P5 a11y audit).
export const PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'],
  ['accent-ink', 'bg'], ['accent-ink', 'surface'], ['accent-ink', 'dropdown-panel'],
  ['menu-text', 'header-bg'], ['text', 'dropdown-panel'], ['consent-text', 'consent-bg'],
  ['code-text', 'code-bg'], ['terminal-text', 'terminal-bg'], ['terminal-muted', 'terminal-bg'],
  ['footer-text', 'footer-bg'], ['footer-heading', 'footer-bg'], ['footer-ink', 'footer-bg'],
  ['text-default', 'background-default'], ['text-secondary', 'background-default'],
  ['text-tertiary', 'background-default'], ['text-error', 'bg'],
  ['on-accent', 'accent'], ['menu-hover', 'header-bg'], ['selection-text', 'selection-bg'],
];
export const EXCEPTIONS = new Map([
  ['on-accent/accent', 'live buttons: white on #00B39F (reusecore/Button)'],
  ['selection-text/selection-bg', 'live ::selection: white on #00B39F (app.style.js)'],
  ['menu-hover/header-bg', 'live nav hover/active: #00B39F on white (light theme only)'],
]);

/** Parse custom properties from the :root and [data-theme="dark"] blocks (media queries ignored). */
export function parseTokens(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const block = (sel) => {
    const i = clean.search(new RegExp(`(^|\\n)${sel.replace(/[[\]"()]/g, '\\$&')}[^{]*\\{`));
    if (i < 0) return {};
    let depth = 0, j = clean.indexOf('{', i);
    const start = j + 1;
    for (; j < clean.length; j++) { if (clean[j] === '{') depth++; else if (clean[j] === '}' && --depth === 0) break; }
    const vars = {};
    for (const m of clean.slice(start, j).matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
    return vars;
  };
  const light = block(':root');
  return { light, dark: { ...light, ...block('[data-theme="dark"]') } };
}

const splitArgs = (s) => { // split on top-level commas
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++; else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  return [...out, cur.trim()];
};

/** Resolve a CSS value to [r, g, b, a] (0–255, alpha 0–1), or null. */
export function toRgba(value, vars, seen = new Set()) {
  const v = value.trim();
  const ref = v.match(/^var\(\s*--([\w-]+)\s*(?:,(.*))?\)$/);
  if (ref) {
    if (seen.has(ref[1])) return null;
    const next = vars[ref[1]] ?? ref[2];
    return next == null ? null : toRgba(next, vars, new Set([...seen, ref[1]]));
  }
  if (v === 'transparent') return [0, 0, 0, 0];
  const hex = v.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = h.match(/../g).map((x) => parseInt(x, 16));
    return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1];
  }
  const fn = v.match(/^rgba?\((.*)\)$/i);
  if (fn) {
    const p = fn[1].replace(/\s*\/\s*/, ',').split(/[\s,]+/).filter(Boolean).map(Number.parseFloat);
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  const mix = v.match(/^color-mix\(\s*in srgb\s*,(.*)\)$/i);
  if (mix) {
    const [a, b] = splitArgs(mix[1]).map((s) => s.match(/^(.*?)(?:\s+([\d.]+)%)?$/));
    const ca = toRgba(a[1], vars, seen), cb = toRgba(b[1], vars, seen);
    if (!ca || !cb) return null;
    const pa = a[2] != null ? a[2] / 100 : b[2] != null ? 1 - b[2] / 100 : 0.5;
    return ca.map((x, i) => x * pa + cb[i] * (1 - pa));
  }
  if (/^white$/i.test(v)) return [255, 255, 255, 1];
  if (/^black$/i.test(v)) return [0, 0, 0, 1];
  return null;
}

const over = (fg, bg) => fg.slice(0, 3).map((c, i) => c * fg[3] + bg[i] * (1 - fg[3]));
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(fg, bg) {
  const base = over(bg, [255, 255, 255, 1]); // an alpha background sits on the page; assume white
  const a = lum(over(fg, base)), b = lum(base);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function report(css) {
  const themes = parseTokens(css);
  const rows = [];
  for (const [theme, vars] of Object.entries(themes)) {
    for (const [fg, bg] of PAIRS) {
      const f = toRgba(`var(--${fg})`, vars), b = toRgba(`var(--${bg})`, vars);
      const key = `${fg}/${bg}`;
      rows.push({ theme, pair: key, ratio: f && b ? contrast(f, b) : NaN, exception: EXCEPTIONS.get(key) });
    }
  }
  return rows;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = report(readFileSync(join(HUGO, 'assets/css/tokens.css'), 'utf8'));
  let failed = 0;
  for (const r of rows) {
    const ok = r.ratio >= 4.5;
    if (!ok && !r.exception) failed++;
    const tag = ok ? 'ok  ' : r.exception ? 'EXC ' : 'FAIL';
    console.log(`${tag} ${r.theme.padEnd(5)} ${r.pair.padEnd(36)} ${Number.isNaN(r.ratio) ? 'unresolved' : `${r.ratio.toFixed(2)}:1`}${!ok && r.exception ? `  (${r.exception})` : ''}`);
  }
  if (failed) { console.error(`${failed} pair(s) below 4.5:1`); process.exit(1); }
}
