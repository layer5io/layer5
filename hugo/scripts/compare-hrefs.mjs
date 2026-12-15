#!/usr/bin/env node
// P2-03/P2-04 acceptance: compare the header and footer href sets of a built Hugo page with the live Gatsby page.
// Usage (from hugo/):
//   node scripts/compare-hrefs.mjs [--hugo public/index.html] [--live https://layer5.io/ | saved.html]
// Exit 1 when a live href is missing from the Hugo page. Hrefs are normalized (origin, trailing slash, &amp;).
// "Edit this page" links (github.com/layer5io/layer5/…) depend on the page and are reported separately.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ORIGIN = "https://layer5.io";

/** Header/footer HTML of a page. Gatsby renders the footer as <section> (FooterWrapper), so it is found by class. */
export function regions(html) {
  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
  let footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? "";
  if (!footer) {
    const i = html.search(/class="[^"]*\bfooter-head\b/); // not the inlined CSS
    const start = i < 0 ? -1 : html.lastIndexOf("<section", i);
    if (start >= 0) footer = html.slice(start, html.indexOf("</body>", start) >>> 0);
  }
  return { header, footer };
}

export function normalize(href) {
  let h = href.replace(/&amp;/g, "&").trim();
  if (h.startsWith(ORIGIN)) h = h.slice(ORIGIN.length) || "/";
  if (/^(#|javascript:|data:)/i.test(h) || h === "") return null;
  // Cloudflare rewrites mailto: links on the live site to /cdn-cgi/l/email-protection#<hex>.
  if (h.startsWith("mailto:") || h.startsWith("/cdn-cgi/l/email-protection")) return "mailto:(address)";
  const [path, query = ""] = h.split(/(?=[?#])/, 2);
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return p + query.replace(/#.*$/, "");
}

export function hrefs(fragment) {
  const out = new Set();
  for (const m of fragment.matchAll(/<a\b[^>]*?\shref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const n = normalize(m[1] ?? m[2] ?? m[3]);
    if (n) out.add(n);
  }
  return out;
}

const isEdit = (h) => h.startsWith("https://github.com/layer5io/layer5/");

export function compare(liveHtml, hugoHtml) {
  const live = regions(liveHtml), hugo = regions(hugoHtml);
  const result = {};
  for (const k of ["header", "footer"]) {
    const a = hrefs(live[k]), b = hrefs(hugo[k]);
    result[k] = {
      live: a.size, hugo: b.size,
      missing: [...a].filter((h) => !b.has(h) && !isEdit(h)).sort(),
      extra: [...b].filter((h) => !a.has(h) && !isEdit(h)).sort(),
      edit: [...new Set([...a, ...b])].filter(isEdit).sort(),
    };
  }
  return result;
}

const arg = (name, def) => {
  const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : def;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hugoPath = arg("--hugo", "public/index.html");
  const liveSrc = arg("--live", `${ORIGIN}/`);
  const liveHtml = /^https?:/.test(liveSrc) ? await (await fetch(liveSrc)).text() : readFileSync(liveSrc, "utf8");
  const r = compare(liveHtml, readFileSync(hugoPath, "utf8"));
  let missing = 0;
  for (const [k, v] of Object.entries(r)) {
    console.log(`${k}: live ${v.live} hrefs, hugo ${v.hugo} hrefs`);
    for (const h of v.missing) console.log(`  missing in hugo: ${h}`);
    for (const h of v.extra) console.log(`  only in hugo:    ${h}`);
    for (const h of v.edit) console.log(`  edit link:       ${h}`);
    missing += v.missing.length;
  }
  if (missing) {
    console.error(`${missing} live href(s) missing`); process.exit(1);
  }
}
