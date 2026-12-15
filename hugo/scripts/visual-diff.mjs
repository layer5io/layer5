#!/usr/bin/env node
/**
 * visual-diff.mjs — Phase 5 visual regression: live Gatsby site vs the Hugo build, side by side.
 *
 *   node scripts/visual-diff.mjs --public public [--live https://layer5.io] [--urls scripts/visual-diff.urls]
 *     [--approvals scripts/visual-diff.approvals.yaml] [--out .bench/visual-diff] [--widths 375,1280]
 *     [--themes light,dark] [--threshold 0.05] [--max-height 8000] [--concurrency 4] [--only /pricing/]
 *     [--chromium /path/to/chrome] [--fail]
 *
 * For every URL in the list and every width × theme, it takes a full-page screenshot (capped at --max-height CSS
 * px) of the live page and of the same path in the Hugo build, which it serves itself from --public (or from
 * --local http://host:port). Theme: localStorage.theme plus prefers-color-scheme (both sites read them). The cookie
 * banner is declined through localStorage.cookie_consent. Animations and transitions are frozen, lazy images are
 * loaded by scrolling the page, IntersectionObserver reports every target as visible (scroll reveals), and dynamic areas (videos, iframes, calendars, countdowns, live counters, carousels)
 * are masked on both sides: the default mask list below plus per-URL `mask=` selectors from the URL file.
 *
 * Score = share of pixels that differ (pixelmatch-style YIQ color distance, 1 px shift tolerance; area present in
 * one screenshot only counts as different), after aligning each 64-row band of the live page with the Hugo page (up to
 * ±256 px), so content that is only pushed down by a taller element above it is not counted again. A page passes at or below the threshold (per-URL `threshold=` wins),
 * or when the approvals file names who approved it. Output: <out>/index.html (live | Hugo | diff, score, pass/fail,
 * approved by), <out>/results.json, <out>/img/*.png, and a Markdown summary on stdout and $GITHUB_STEP_SUMMARY.
 * --fail exits 1 when a page is over its threshold and not approved.
 *
 * Dependencies: playwright-core (resolved from hugo/node_modules, NODE_PATH or --playwright <dir>) and a Chromium
 * (--chromium, $CHROMIUM_PATH, or Playwright's own download). PNG decoding, diffing and encoding are built in.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

/* Dynamic areas masked on every page. Each selector matches the widget on one side (Gatsby or Hugo markup);
   masking both sides paints the same box, so the widget's live state never counts as a difference. */
export const DEFAULT_MASK = [
  "video", "iframe", "canvas", "lite-youtube",
  // calendars, countdowns, live counters (GitHub stars, Slack members), terminals, graphs
  ".fc", "[data-island=\"calendar\"]", "[data-island=\"countdown\"]", "[data-count]",
  "[data-island=\"cytoscape\"]", ".mshr-steps__terminal", ".terminal-wrapper", "[class*=\"TerminalWrapper\"]",
  // carousels and sliders (autoplay: the visible slide depends on timing)
  ".slick-slider", ".swiper", ".swiper-container", ".react-multi-carousel-list",
  "[data-island$=\"slider\"]", "[data-island$=\"carousel\"]", "[data-island$=\"swiper\"]", "[data-carousel]", "[data-carousel-track]",
].join(", ");

/* CSS injected into both pages before the screenshot: no motion, no blinking caret, no smooth scrolling. */
export const FREEZE_CSS = `*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important;
  animation-iteration-count: 1 !important; transition: none !important; caret-color: transparent !important; }
html { scroll-behavior: auto !important; }`;

/* Init script: every viewport IntersectionObserver gets a 100000 px root margin, so it reports its targets as visible. A full-page screenshot only scrolls the
   capture, not the viewport, so scroll-reveal sections (the Gatsby home features fade in and back out on scroll) and
   whenVisible islands would otherwise stay in their hidden state on one side and not the other. */
export const IO_SHIM = `(() => {
  const Native = window.IntersectionObserver;
  if (!Native) return;
  window.IntersectionObserver = class extends Native {
    constructor(cb, opts = {}) { super(cb, opts.root ? opts : { ...opts, rootMargin: '100000px' }); }
  };
})();`;

/* ---------------------------------------------------------------- URL list and approvals (pure) */

/* URL file: one root-relative path per line, then optional `threshold=<0..1>` and `mask=<CSS selector list>` (mask
   takes the rest of the line). Lines starting with "#" are comments. */
export function parseUrlList(text) {
  const out = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^(\S+)(.*)$/.exec(line);
    const entry = { path: m[1] };
    let rest = m[2];
    const mask = /\bmask=(.*)$/.exec(rest);
    if (mask) {
      entry.mask = mask[1].trim(); rest = rest.slice(0, mask.index);
    }
    const th = /\bthreshold=([\d.]+)/.exec(rest);
    if (th) entry.threshold = Number(th[1]);
    if (!entry.path.startsWith("/")) throw new Error(`visual-diff: URL must be root-relative: ${entry.path}`);
    out.push(entry);
  }
  return out;
}

const unquote = (s) => {
  const v = s.trim();
  return /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v;
};

/* Approvals file, a small YAML subset: top-level keys are URL paths, each a map of scalars or inline lists.
     /pricing/:
       approved_by: "Jane Doe (@jdoe)"
       date: 2026-12-05
       variants: [375-dark, 1280-dark]   # optional; all variants when absent
       note: "Currency switcher renders after load"                                                              */
export function parseApprovals(text) {
  const out = {};
  let cur = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "").replace(/^#.*$/, "");
    if (!line.trim()) continue;
    const top = /^(\S[^:]*|"[^"]+"|'[^']+'):\s*$/.exec(line);
    if (top) {
      cur = out[unquote(top[1])] = {}; continue;
    }
    const kv = /^\s+([\w-]+):\s*(.*)$/.exec(line);
    if (!kv || !cur) throw new Error(`visual-diff: cannot parse approvals line: ${raw}`);
    const v = kv[2].trim();
    cur[kv[1]] = v.startsWith("[") ? v.replace(/^\[|\]$/g, "").split(",").map(unquote).filter(Boolean) : unquote(v);
  }
  return out;
}

/* Approval entry for one URL and variant ("1280-dark"), or null. */
export function approvalFor(approvals, url, variant) {
  const a = approvals[url];
  if (!a?.approved_by) return null;
  if (Array.isArray(a.variants) && a.variants.length && !a.variants.includes(variant)) return null;
  return a;
}

export const slug = (p) => p.replace(/^\/|\/$/g, "").replace(/[^\w-]+/g, "_") || "home";

/* ---------------------------------------------------------------- PNG codec (pure, 8-bit non-interlaced) */

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* Decodes an 8-bit PNG (gray, gray+alpha, RGB or RGBA; what Chromium writes) to { width, height, data: RGBA }. */
export function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let pos = 8; let width; let height; let depth; let type; let interlace;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const name = buf.toString("ascii", pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + len);
    if (name === "IHDR") {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      depth = body[8]; type = body[9]; interlace = body[12];
    } else if (name === "IDAT") idat.push(body);
    else if (name === "IEND") break;
    pos += 12 + len;
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[type];
  if (depth !== 8 || !channels || interlace) throw new Error(`unsupported PNG (depth ${depth}, type ${type}, interlace ${interlace})`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const px = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? px[dst + x - channels] : 0;
      const b = y ? px[dst - stride + x] : 0;
      const c = y && x >= channels ? px[dst - stride + x - channels] : 0;
      let v = raw[src + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[dst + x] = v & 0xff;
    }
  }
  if (channels === 4) return { width, height, data: px };
  const data = Buffer.alloc(width * height * 4);
  for (let i = 0, j = 0; i < width * height; i++, j += channels) {
    const g = channels <= 2;
    data[i * 4] = px[j]; data[i * 4 + 1] = g ? px[j] : px[j + 1]; data[i * 4 + 2] = g ? px[j] : px[j + 2];
    data[i * 4 + 3] = channels === 2 ? px[j + 1] : 255;
  }
  return { width, height, data };
}

/* Encodes { width, height, data: RGBA } as a PNG (filter "Sub" on every row). */
export function encodePng({ width, height, data }) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 1;
    for (let x = 0; x < stride; x++) {
      raw[y * (stride + 1) + 1 + x] = (data[y * stride + x] - (x >= 4 ? data[y * stride + x - 4] : 0)) & 0xff;
    }
  }
  const chunk = (name, body) => {
    const head = Buffer.alloc(8); head.writeUInt32BE(body.length, 0); head.write(name, 4, "ascii");
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
    return Buffer.concat([head, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]);
}

/* ---------------------------------------------------------------- diff (pure) */

const MAX_DELTA = 35215; // pixelmatch: largest possible YIQ distance

/* Squared YIQ distance between RGBA pixel i of a and j of b, both blended over white (pixelmatch's colorDelta). */
function colorDelta(a, i, b, j) {
  const blend = (c, al) => 255 + (c - 255) * al;
  const aa = a[i + 3] / 255; const ba = b[j + 3] / 255;
  const r1 = blend(a[i], aa); const g1 = blend(a[i + 1], aa); const b1 = blend(a[i + 2], aa);
  const r2 = blend(b[j], ba); const g2 = blend(b[j + 1], ba); const b2 = blend(b[j + 2], ba);
  const y = (r1 - r2) * 0.29889531 + (g1 - g2) * 0.58662247 + (b1 - b2) * 0.11448223;
  const iq = (r1 - r2) * 0.59597799 - (g1 - g2) * 0.2741761 - (b1 - b2) * 0.32180189;
  const q = (r1 - r2) * 0.21147017 - (g1 - g2) * 0.52261711 + (b1 - b2) * 0.31114694;
  return 0.5053 * y * y + 0.299 * iq * iq + 0.1957 * q * q;
}

/* Per-row signature: mean luminance of `buckets` vertical strips of each row (Float32Array, height × buckets). */
function rowSignatures(img, buckets = 16) {
  const sig = new Float32Array(img.height * buckets);
  const w = img.width / buckets;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      sig[y * buckets + Math.min(buckets - 1, Math.floor(x / w))] += img.data[i] * 0.299 + img.data[i + 1] * 0.587 + img.data[i + 2] * 0.114;
    }
  }
  for (let k = 0; k < sig.length; k++) sig[k] /= w;
  return sig;
}

/* Vertical offset of b for each band of `band` rows of a: the shift in [-maxShift, maxShift] whose rows look most
   alike (row signatures), ties going to the previous band's shift. One element inserted or resized higher up the page
   then moves the rest of b by a few pixels without making every later pixel "different". */
export function alignBands(a, b, { band = 64, maxShift = 256, buckets = 16 } = {}) {
  const sa = rowSignatures(a, buckets); const sb = rowSignatures(b, buckets);
  const offsets = [];
  let prev = 0;
  for (let y0 = 0; y0 < a.height; y0 += band) {
    const y1 = Math.min(a.height, y0 + band);
    let best = prev; let bestCost = Infinity;
    for (let off = -maxShift; off <= maxShift; off++) {
      if (y0 + off < 0 || y1 + off > b.height) continue;
      let cost = 0;
      for (let y = y0; y < y1 && cost < bestCost; y++) {
        for (let k = 0; k < buckets; k++) cost += Math.abs(sa[y * buckets + k] - sb[(y + off) * buckets + k]);
      }
      cost += Math.abs(off - prev) * 1e-3;
      if (cost < bestCost) {
        bestCost = cost; best = off;
      }
    }
    offsets.push(best);
    prev = best;
  }
  return offsets;
}

/* Compares two RGBA images of possibly different sizes. With `align` (default), each 64-row band of a is compared
   with b shifted by alignBands' offset. A pixel matches when its color is within `tolerance` (0..1, pixelmatch's
   threshold) of the pixel at the same (shifted) spot in b, or of one of its 8 neighbours (sub-pixel text and
   anti-aliasing). Pixels with no counterpart differ, and so do the rows by which the taller image exceeds the other.
   Returns the score (differing / compared pixels) and a diff image: a faded copy of a, differing pixels red, area
   that exists in one image only orange. */
export function diffImages(a, b, { tolerance = 0.1, align = true, band = 64 } = {}) {
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const max = MAX_DELTA * tolerance * tolerance;
  const offsets = align ? alignBands(a, b, { band }) : [];
  const out = Buffer.alloc(width * height * 4);
  let diff = 0;
  for (let y = 0; y < height; y++) {
    const yb = y + (offsets[Math.floor(y / band)] ?? 0);
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      const inA = x < a.width && y < a.height;
      const inB = x < b.width && yb >= 0 && yb < b.height;
      if (!inA || !inB) {
        diff++; out[o] = 255; out[o + 1] = 165; out[o + 2] = 0; out[o + 3] = 255; continue;
      }
      const i = (y * a.width + x) * 4;
      let same = colorDelta(a.data, i, b.data, (yb * b.width + x) * 4) <= max;
      for (let dy = -1; !same && dy <= 1; dy++) {
        for (let dx = -1; !same && dx <= 1; dx++) {
          const nx = x + dx; const ny = yb + dy;
          if ((dx || dy) && nx >= 0 && ny >= 0 && nx < b.width && ny < b.height) same = colorDelta(a.data, i, b.data, (ny * b.width + nx) * 4) <= max;
        }
      }
      if (same) {
        const g = 255 - (255 - (a.data[i] * 0.299 + a.data[i + 1] * 0.587 + a.data[i + 2] * 0.114)) * 0.15;
        out[o] = g; out[o + 1] = g; out[o + 2] = g; out[o + 3] = 255;
      } else {
        diff++; out[o] = 230; out[o + 1] = 0; out[o + 2] = 0; out[o + 3] = 255;
      }
    }
  }
  return { score: diff / (width * height), diffPixels: diff, width, height, offsets, image: { width, height, data: out } };
}

/* Pass / approved / fail for one result. */
export function verdict(score, threshold, approval) {
  if (score <= threshold) return "pass";
  return approval ? "approved" : "fail";
}

/* ---------------------------------------------------------------- report (pure) */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
const pct = (x) => (x == null ? "—" : `${(x * 100).toFixed(2)}%`);

export function summaryMarkdown(results, { limit = 15 } = {}) {
  const sorted = [...results].sort((x, y) => (y.score ?? 2) - (x.score ?? 2));
  const count = (v) => results.filter((r) => r.verdict === v).length;
  const lines = ["### Visual diff (live Gatsby vs Hugo)", "",
    `${results.length} screenshots pairs: **${count("pass")} pass**, ${count("approved")} approved, **${count("fail")} fail**, ${count("error")} errors.`, "",
    "| URL | variant | diff | height live / Hugo | verdict |", "|---|---|---:|---|---|"];
  for (const r of sorted.slice(0, limit)) {
    lines.push(`| \`${r.url}\` | ${r.variant} | ${r.error ? "error" : pct(r.score)} | ${r.liveHeight ?? "—"} / ${r.hugoHeight ?? "—"} | ${r.verdict}${r.approval ? ` (${r.approval.approved_by})` : ""} |`);
  }
  return `${lines.join("\n")}\n`;
}

export function renderReport(results, { live, threshold, generated }) {
  const sorted = [...results].sort((x, y) => (y.score ?? 2) - (x.score ?? 2));
  const rows = sorted.map((r, n) => `<tr class="${r.verdict}"><td><a href="#r${n}">${esc(r.url)}</a></td><td>${esc(r.variant)}</td>
<td class="num">${r.error ? "error" : pct(r.score)}</td><td class="num">${pct(r.threshold)}</td><td class="num">${r.liveHeight ?? "—"} / ${r.hugoHeight ?? "—"}</td>
<td><span class="badge">${r.verdict}</span></td><td>${esc(r.approval?.approved_by ?? "")}</td></tr>`).join("\n");
  const cards = sorted.map((r, n) => `<section id="r${n}" class="card ${r.verdict}">
<h2><a href="${esc(live + r.url)}">${esc(r.url)}</a> · ${esc(r.variant)} · <span class="badge">${r.verdict}</span> ${r.error ? "" : `${pct(r.score)} (threshold ${pct(r.threshold)})`}</h2>
<p>Approved by: <strong>${esc(r.approval?.approved_by || "—")}</strong>${r.approval?.note ? ` · ${esc(r.approval.note)}` : ""}${r.error ? ` · <span class="err">${esc(r.error)}</span>` : ""}</p>
${r.error ? "" : `<div class="trio"><figure><figcaption>Live (Gatsby)</figcaption><img loading="lazy" src="${esc(r.images.live)}" alt="Live ${esc(r.url)} ${esc(r.variant)}"></figure>
<figure><figcaption>Hugo</figcaption><img loading="lazy" src="${esc(r.images.hugo)}" alt="Hugo ${esc(r.url)} ${esc(r.variant)}"></figure>
<figure><figcaption>Diff</figcaption><img loading="lazy" src="${esc(r.images.diff)}" alt="Diff ${esc(r.url)} ${esc(r.variant)}"></figure></div>`}
</section>`).join("\n");
  const count = (v) => results.filter((r) => r.verdict === v).length;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Visual diff report</title><style>
:root{color-scheme:light dark;--bg:#fff;--fg:#1e2117;--muted:#666;--line:#ddd;--pass:#00b39f;--fail:#d32f2f;--appr:#ebc017}
@media (prefers-color-scheme:dark){:root{--bg:#121212;--fg:#eee;--muted:#aaa;--line:#333}}
body{margin:0;padding:16px;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,sans-serif}
table{border-collapse:collapse;width:100%;margin:1rem 0}td,th{border-bottom:1px solid var(--line);padding:4px 8px;text-align:left}
.num{text-align:right;font-variant-numeric:tabular-nums}a{color:inherit}
.badge{display:inline-block;padding:0 6px;border-radius:4px;color:#fff;background:var(--muted)}
.pass .badge{background:var(--pass)}.fail .badge,.error .badge{background:var(--fail)}.approved .badge{background:var(--appr);color:#000}
.card{border-top:2px solid var(--line);padding-top:8px;margin-top:24px}.card h2{font-size:16px}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:start}
.trio figure{margin:0;max-height:1600px;overflow:auto;border:1px solid var(--line)}.trio img{width:100%;display:block}
figcaption{position:sticky;top:0;background:var(--bg);font-weight:600;padding:2px 4px}.err{color:var(--fail)}
@media (max-width:700px){.trio{grid-template-columns:1fr}}</style></head><body>
<h1>Visual diff: ${esc(live)} vs Hugo</h1>
<p>${esc(generated)} · ${results.length} pairs · default threshold ${pct(threshold)} · ${count("pass")} pass · ${count("approved")} approved · ${count("fail")} fail · ${count("error")} errors.
Red: pixels that differ. Orange: area only one page has (height or width differ). Pink boxes: masked dynamic areas.</p>
<table><thead><tr><th>URL</th><th>variant</th><th class="num">diff</th><th class="num">threshold</th><th class="num">height live / Hugo</th><th>verdict</th><th>approved by</th></tr></thead>
<tbody>${rows}</tbody></table>
${cards}
</body></html>
`;
}

/* ---------------------------------------------------------------- browser work */

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf", ".wasm": "application/wasm" };

/* Minimal static server for the Hugo public/ folder (directory → index.html, 404.html for misses). */
function serve(dir) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(dir, p);
    if (!file.startsWith(path.resolve(dir))) {
      res.writeHead(403).end(); return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    let status = 200;
    if (!fs.existsSync(file)) {
      file = path.join(dir, "404.html"); status = 404; p = "/404.html";
    }
    if (!fs.existsSync(file)) {
      res.writeHead(404).end(); return;
    }
    res.writeHead(status, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function loadPlaywright(dir) {
  const tries = [dir && path.join(dir, "x.js"), path.join(process.cwd(), "x.js"), import.meta.url].filter(Boolean);
  for (const from of tries) {
    try {
      return createRequire(from)("playwright-core");
    } catch { /* next */ }
  }
  throw new Error("visual-diff: playwright-core not found. `npm install --no-save playwright-core@1.58.2` (CI does) or pass --playwright <dir with node_modules>.");
}

async function shoot(browser, url, { width, theme, mask, maxHeight }) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce", deviceScaleFactor: 1 });
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem("theme", t); localStorage.setItem("cookie_consent", "declined");
    } catch { /* private mode */ }
  }, theme);
  await ctx.addInitScript(IO_SHIM);
  const page = await ctx.newPage();
  try {
    const res = await page.goto(url, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.addStyleTag({ content: FREEZE_CSS });
    // Scroll through the page so lazy images and whenVisible islands load, then back to the top.
    await page.evaluate(async (cap) => {
      const step = window.innerHeight;
      for (let y = 0; y < Math.min(document.documentElement.scrollHeight, cap); y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    }, maxHeight);
    await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.waitForTimeout(500);
    const full = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0));
    const height = Math.min(full, maxHeight);
    const png = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width, height }, mask: [page.locator(mask)], maskColor: "#FF00FF", animations: "disabled", timeout: 60000 });
    return { png, status: res?.status() ?? 0, height: full };
  } finally {
    await ctx.close();
  }
}

async function main(argv) {
  const get = (f, d) => {
    const i = argv.indexOf(f); return i < 0 ? d : argv[i + 1];
  };
  const here = path.dirname(new URL(import.meta.url).pathname);
  const live = get("--live", "https://layer5.io").replace(/\/$/, "");
  const out = path.resolve(get("--out", ".bench/visual-diff"));
  const threshold = Number(get("--threshold", 0.05));
  const maxHeight = Number(get("--max-height", 8000));
  const widths = get("--widths", "375,1280").split(",").map(Number);
  const themes = get("--themes", "light,dark").split(",");
  const concurrency = Number(get("--concurrency", 4));
  const only = get("--only");
  let urls = parseUrlList(fs.readFileSync(get("--urls", path.join(here, "visual-diff.urls")), "utf8"));
  if (only) urls = urls.filter((u) => only.split(",").includes(u.path));
  const approvalsFile = get("--approvals", path.join(here, "visual-diff.approvals.yaml"));
  const approvals = fs.existsSync(approvalsFile) ? parseApprovals(fs.readFileSync(approvalsFile, "utf8")) : {};

  let local = get("--local");
  let server;
  if (!local) {
    server = await serve(path.resolve(get("--public", "public")));
    local = `http://127.0.0.1:${server.address().port}`;
  }
  const { chromium } = loadPlaywright(get("--playwright"));
  const exe = get("--chromium", process.env.CHROMIUM_PATH);
  const launch = () => chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox", "--hide-scrollbars", "--font-render-hinting=none"] });
  // A crashed renderer can take the whole browser down; relaunch it (once per crash) so later pages still run.
  let browser = await launch();
  let relaunching = null;
  const current = async () => {
    if (!browser.isConnected()) {
      relaunching ||= launch().then((b) => {
        browser = b; relaunching = null; return b;
      });
      return relaunching;
    }
    return browser;
  };
  fs.mkdirSync(path.join(out, "img"), { recursive: true });

  const jobs = [];
  for (const u of urls) for (const width of widths) for (const theme of themes) jobs.push({ ...u, width, theme, variant: `${width}-${theme}` });
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const j = jobs[next++];
      const base = `${slug(j.path)}-${j.variant}`;
      const approval = approvalFor(approvals, j.path, j.variant);
      const th = j.threshold ?? threshold;
      const mask = j.mask ? `${DEFAULT_MASK}, ${j.mask}` : DEFAULT_MASK;
      const r = { url: j.path, variant: j.variant, threshold: th, approval };
      try {
        const opts = { width: j.width, theme: j.theme, mask, maxHeight };
        const pair = async () => {
          const br = await current(); return Promise.all([shoot(br, live + j.path, opts), shoot(br, local + j.path, opts)]);
        };
        // One retry: very tall pages occasionally crash the capture under load.
        const [a, b] = await pair().catch(pair);
        const d = diffImages(decodePng(a.png), decodePng(b.png));
        const images = { live: `img/${base}-live.png`, hugo: `img/${base}-hugo.png`, diff: `img/${base}-diff.png` };
        fs.writeFileSync(path.join(out, images.live), a.png);
        fs.writeFileSync(path.join(out, images.hugo), b.png);
        fs.writeFileSync(path.join(out, images.diff), encodePng(d.image));
        Object.assign(r, { score: d.score, liveHeight: a.height, hugoHeight: b.height, liveStatus: a.status, hugoStatus: b.status, images });
        r.verdict = b.status >= 400 ? "fail" : verdict(d.score, th, approval);
      } catch (e) {
        Object.assign(r, { error: e.message.split("\n")[0], verdict: "error" });
      }
      results.push(r);
      console.error(`${String(results.length).padStart(4)}/${jobs.length} ${r.verdict.padEnd(8)} ${r.error ? "error" : pct(r.score).padStart(7)} ${j.path} ${j.variant}`);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  await browser.close().catch(() => {});
  server?.close();

  const generated = new Date().toISOString();
  fs.writeFileSync(path.join(out, "results.json"), JSON.stringify({ generated, live, threshold, maxHeight, results }, null, 2));
  fs.writeFileSync(path.join(out, "index.html"), renderReport(results, { live, threshold, generated }));
  const md = summaryMarkdown(results);
  process.stdout.write(md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  console.error(`visual-diff: report at ${path.join(out, "index.html")}`);
  return argv.includes("--fail") && results.some((r) => r.verdict === "fail" || r.verdict === "error") ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(await main(process.argv.slice(2)));
