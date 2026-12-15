#!/usr/bin/env node
/**
 * ci-summary.mjs — P1-01: Gatsby and Hugo build numbers side by side in the CI job summary.
 *
 *   /usr/bin/time -v -o .bench/time-hugo-cold.txt hugo --minify --gc -d public
 *   node scripts/ci-summary.mjs collect --name hugo-cold --time .bench/time-hugo-cold.txt --public public --out .bench/metrics-hugo-cold.json
 *   node scripts/ci-summary.mjs report .bench/metrics-*.json      # markdown table → stdout and $GITHUB_STEP_SUMMARY
 *
 * Only GNU `time -v` output is accepted (memory method `gnu-time-max-rss`), so every number in the table is a real
 * wall time and peak RSS from the same kind of runner. Zero dependencies.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseGnuTime, countIndexHtml } from "./bench.mjs";

export function dirBytes(dir) {
  let n = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    n += e.isDirectory() ? dirBytes(p) : e.isFile() ? fs.statSync(p).size : 0;
  }
  return n;
}

export function collect({ name, timeText, publicDir, extra = {} }) {
  const t = parseGnuTime(timeText);
  const exit = timeText.match(/Exit status:\s*(\d+)/);
  return {
    name, build_seconds: t.build_seconds, peak_rss_mb: t.memory_mb, memory_method: "gnu-time-max-rss",
    exit_status: exit ? Number(exit[1]) : null,
    pages: publicDir ? countIndexHtml(publicDir) : null,
    public_mb: publicDir ? Math.round(dirBytes(publicDir) / 1048576) : null,
    ...extra,
  };
}

const fmtS = (s) => (s >= 120 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${s} s`);
const fmtMb = (m) => (m >= 1024 ? `${(m / 1024).toFixed(1)} GB` : `${m} MB`);

export function report(metrics) {
  const order = ["gatsby", "hugo-cold", "hugo-warm"];
  const rank = (n) => (order.includes(n) ? order.indexOf(n) : order.length);
  const rows = [...metrics].sort((a, b) => rank(a.name) - rank(b.name));
  const lines = ["### Build metrics (GitHub-hosted Linux, `/usr/bin/time -v`)", "",
    "| build | wall time | peak RSS | pages (index.html) | public/ size | runner / version |", "|---|---:|---:|---:|---:|---|"];
  for (const m of rows) {
    lines.push(`| ${m.name}${m.exit_status ? ` (exit ${m.exit_status})` : ""} | ${fmtS(m.build_seconds)} | ${fmtMb(m.peak_rss_mb)} | ${m.pages ?? ""} | ${m.public_mb == null ? "" : fmtMb(m.public_mb)} | ${[m.runner, m.version].filter(Boolean).join(" · ")} |`);
  }
  if (!rows.some((m) => m.name === "gatsby")) {
    lines.push("", "_No Gatsby baseline in this run. Run the workflow manually with `gatsby_baseline: true` to measure it._");
  }
  const g = rows.find((m) => m.name === "gatsby"), h = rows.find((m) => m.name === "hugo-cold");
  if (g && h && h.build_seconds && h.peak_rss_mb) {
    lines.push("", `Hugo cold vs Gatsby: **${(g.build_seconds / h.build_seconds).toFixed(0)}× faster**, **${(g.peak_rss_mb / h.peak_rss_mb).toFixed(0)}× less peak memory**` +
      ` (page counts differ until Phase 3 lands: ${g.pages} vs ${h.pages}).`);
  }
  return lines.join("\n") + "\n";
}

function main() {
  const [cmd, ...a] = process.argv.slice(2);
  const get = (f) => {
    const i = a.indexOf(f); return i < 0 ? undefined : a[i + 1];
  };
  if (cmd === "collect") {
    const m = collect({
      name: get("--name"), timeText: fs.readFileSync(get("--time"), "utf8"), publicDir: get("--public"),
      extra: { runner: process.env.ImageOS || process.platform, version: get("--version") || undefined },
    });
    fs.mkdirSync(path.dirname(get("--out")), { recursive: true });
    fs.writeFileSync(get("--out"), JSON.stringify(m, null, 1) + "\n");
    console.log(JSON.stringify(m));
  } else if (cmd === "report") {
    const files = a.filter((f) => f.endsWith(".json") && fs.existsSync(f));
    const md = report(files.map((f) => JSON.parse(fs.readFileSync(f, "utf8"))));
    process.stdout.write(md);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
  } else {
    console.error("Usage: ci-summary.mjs collect --name <n> --time <time -v output> [--public <dir>] [--version <v>] --out <json>\n       ci-summary.mjs report <metrics.json>…");
    process.exit(2);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
