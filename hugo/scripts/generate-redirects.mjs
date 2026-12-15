#!/usr/bin/env node
/**
 * generate-redirects.mjs
 *
 * Materializes src/utils/redirects.yaml entries as Hugo content stubs using
 * layout: "redirect" (which renders a static <meta http-equiv="refresh"> HTML
 * stub per path, compatible with GitHub Pages and verify-urls.mjs).
 *
 * Phase 5 redirect parity: a target that is itself a redirect source (another redirects.yaml entry, or an `aliases`
 * entry of a content page) is resolved to its final URL, so no stub points at another stub. A source that a content
 * page already declares in `aliases` gets no stub here (Hugo would write the same file twice). Internal targets get
 * the trailing slash Hugo pages have, which saves the GitHub Pages 301 hop.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..");
const DEFAULT_YAML = path.join(REPO_ROOT, "src", "utils", "redirects.yaml");
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, "hugo", "content", "redirects");
const DEFAULT_CONTENT_DIR = path.join(REPO_ROOT, "hugo", "content");

// Paths served natively by Hugo that must not be overwritten by redirect stubs.
const SKIP_FROM_PATHS = new Set(["/sitemap.xml"]);

export function normalizeFromPath(rawPath) {
  let p = String(rawPath || "").trim();
  if (!p.startsWith("/")) p = "/" + p;
  if (/\.[a-z0-9]{2,5}$/i.test(p)) return p;
  return p.endsWith("/") ? p : `${p}/`;
}

export function parseRedirectsYaml(yamlText) {
  const entries = [];
  let current = null;

  for (const rawLine of String(yamlText || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const fromMatch = line.match(/^-?\s*fromPath:\s*["']?([^"'\n]+?)["']?\s*$/);
    if (fromMatch) {
      if (current?.fromPath && current?.toPath) entries.push(current);
      current = { fromPath: fromMatch[1].trim(), toPath: "" };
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

const isExternalUrl = (u) => /^https?:\/\//i.test(u);

/** Internal targets: root path with a trailing slash (unless a file); external targets unchanged. */
export function normalizeTarget(target) {
  const t = String(target || "").trim();
  return isExternalUrl(t) ? t : normalizeFromPath(t);
}

/** `aliases` of one content file's front matter, normalized, with the page `url`. */
export function pageAliases(md) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md);
  if (!fm) return { url: null, aliases: [] };
  const lines = fm[1].split(/\r?\n/);
  const url = (/^url:\s*["']?([^"'\n]+?)["']?\s*$/m.exec(fm[1]) || [])[1] || null;
  const i = lines.findIndex((l) => /^aliases:/.test(l));
  const aliases = [];
  if (i >= 0) {
    const inline = lines[i].slice("aliases:".length).trim();
    if (inline) aliases.push(...inline.replace(/^\[|\]$/g, "").split(","));
    else for (let j = i + 1; j < lines.length && /^\s*-\s/.test(lines[j]); j++) aliases.push(lines[j].replace(/^\s*-\s*/, ""));
  }
  return { url: url && normalizeFromPath(url), aliases: aliases.map((a) => a.trim().replace(/^["']|["']$/g, "")).filter(Boolean).map(normalizeFromPath) };
}

/** Map(alias → page url) for every content page outside content/redirects. */
export function contentAliasMap(contentDir) {
  const map = new Map();
  if (!contentDir || !fs.existsSync(contentDir)) return map;
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (!(d === contentDir && e.name === "redirects")) walk(p);
      } else if (/\.(md|html)$/.test(e.name)) {
        const { url, aliases } = pageAliases(fs.readFileSync(p, "utf8"));
        if (url) for (const a of aliases) map.set(a, url);
      }
    }
  };
  walk(contentDir);
  return map;
}

/**
 * redirects: [{ url, target }] from deduplicateRedirects; aliases: Map(alias → page url). Drops entries a page alias
 * already serves, and resolves every target through redirect and alias chains to its final URL.
 */
export function resolveRedirects(redirects, aliases = new Map()) {
  const own = new Map(redirects.map((r) => [r.url, normalizeTarget(r.target)]));
  const final = (t) => {
    const seen = new Set();
    while (!isExternalUrl(t) && (own.has(t) || aliases.has(t)) && !seen.has(t)) {
      seen.add(t); t = own.get(t) ?? aliases.get(t);
    }
    return t;
  };
  return redirects
    .filter((r) => !aliases.has(r.url))
    .map((r) => ({ url: r.url, target: final(normalizeTarget(r.target)) }));
}

export function slugForRedirectUrl(url) {
  const slug = url
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return slug || "root";
}

export function renderRedirectMarkdown({ url, target }) {
  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
  return [
    "---",
    `title: "Redirect to ${esc(target)}"`,
    `url: "${esc(url)}"`,
    `target: "${esc(target)}"`,
    "layout: \"redirect\"",
    "outputs:",
    "  - HTML",
    "sitemap:",
    "  disable: true",
    "build:",
    "  list: never",
    "---",
    "",
  ].join("\n");
}

const SECTION_INDEX = [
  "---",
  "title: Redirects",
  "build:",
  "  render: never",
  "  list: never",
  "cascade:",
  "  build:",
  "    list: never",
  "    render: always",
  "---",
  "",
].join("\n");

export function generateRedirectFiles({ yamlPath = DEFAULT_YAML, outDir = DEFAULT_OUT_DIR, contentDir = DEFAULT_CONTENT_DIR } = {}) {
  const yamlText = fs.readFileSync(yamlPath, "utf8");
  const parsed = parseRedirectsYaml(yamlText);
  const redirects = resolveRedirects(deduplicateRedirects(parsed), contentAliasMap(contentDir));

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "_index.md"), SECTION_INDEX, "utf8");

  const usedSlugs = new Set();
  for (const item of redirects) {
    let slug = slugForRedirectUrl(item.url);
    while (usedSlugs.has(slug)) slug += "-alt";
    usedSlugs.add(slug);
    fs.writeFileSync(path.join(outDir, `${slug}.md`), renderRedirectMarkdown(item), "utf8");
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
