#!/usr/bin/env node
/**
 * generate-redirects.mjs
 *
 * Materializes src/utils/redirects.yaml entries as Hugo content stubs using
 * layout: "redirect" (which renders a static <meta http-equiv="refresh"> HTML
 * stub per path, compatible with GitHub Pages and verify-urls.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_YAML = path.join(REPO_ROOT, 'src', 'utils', 'redirects.yaml');
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, 'hugo', 'content', 'redirects');

// Paths served natively by Hugo that must not be overwritten by redirect stubs.
const SKIP_FROM_PATHS = new Set(['/sitemap.xml']);

export function normalizeFromPath(rawPath) {
  let p = String(rawPath || '').trim();
  if (!p.startsWith('/')) p = '/' + p;
  if (/\.[a-z0-9]{2,5}$/i.test(p)) return p;
  return p.endsWith('/') ? p : `${p}/`;
}

export function parseRedirectsYaml(yamlText) {
  const entries = [];
  let current = null;

  for (const rawLine of String(yamlText || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const fromMatch = line.match(/^-?\s*fromPath:\s*["']?([^"'\n]+?)["']?\s*$/);
    if (fromMatch) {
      if (current?.fromPath && current?.toPath) entries.push(current);
      current = { fromPath: fromMatch[1].trim(), toPath: '' };
      continue;
    }

    const toMatch = line.match(/^toPath:\s*["']?([^"'\n]+?)["']?\s*$/);
    if (toMatch && current) {
      current.toPath = toMatch[1].trim();
    }
  }
  if (current?.fromPath && current?.toPath) entries.push(current);
  return entries;
}

export function deduplicateRedirects(entries) {
  const seen = new Map();
  for (const entry of entries) {
    const url = normalizeFromPath(entry.fromPath);
    if (SKIP_FROM_PATHS.has(url)) continue;
    if (!seen.has(url)) {
      seen.set(url, { url, target: entry.toPath.trim() });
    }
  }
  return [...seen.values()].sort((a, b) => a.url.localeCompare(b.url));
}

export function slugForRedirectUrl(url) {
  const slug = url
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return slug || 'root';
}

export function renderRedirectMarkdown({ url, target }) {
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return [
    '---',
    `title: "Redirect to ${esc(target)}"`,
    `url: "${esc(url)}"`,
    `target: "${esc(target)}"`,
    'layout: "redirect"',
    'outputs:',
    '  - HTML',
    'sitemap:',
    '  disable: true',
    'build:',
    '  list: never',
    '---',
    '',
  ].join('\n');
}

const SECTION_INDEX = [
  '---',
  'title: Redirects',
  'build:',
  '  render: never',
  '  list: never',
  'cascade:',
  '  build:',
  '    list: never',
  '    render: always',
  '---',
  '',
].join('\n');

export function generateRedirectFiles({ yamlPath = DEFAULT_YAML, outDir = DEFAULT_OUT_DIR } = {}) {
  const yamlText = fs.readFileSync(yamlPath, 'utf8');
  const parsed = parseRedirectsYaml(yamlText);
  const redirects = deduplicateRedirects(parsed);

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, '_index.md'), SECTION_INDEX, 'utf8');

  const usedSlugs = new Set();
  for (const item of redirects) {
    let slug = slugForRedirectUrl(item.url);
    while (usedSlugs.has(slug)) slug += '-alt';
    usedSlugs.add(slug);
    fs.writeFileSync(path.join(outDir, `${slug}.md`), renderRedirectMarkdown(item), 'utf8');
  }

  return { parsedCount: parsed.length, writtenCount: redirects.length, redirects };
}

function main() {
  const { parsedCount, writtenCount } = generateRedirectFiles();
  console.log(`Parsed ${parsedCount} redirects.yaml entries; generated ${writtenCount} unique Hugo redirect stubs in hugo/content/redirects/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
