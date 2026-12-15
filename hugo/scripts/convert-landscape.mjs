#!/usr/bin/env node
/**
 * convert-landscape.mjs — Gatsby src/collections/landscape/*.js → Hugo data/landscape/*.json (P3-13).
 *
 * Zero dependencies (Node >= 18). Deterministic and idempotent: same input, byte-identical output, and files
 * whose content did not change are not rewritten.
 *
 *   node scripts/convert-landscape.mjs --src <gatsby>/src/collections/landscape --dest data/landscape
 *
 * Each source file is a JS module made of `import X from "…/assets/images/<sub>.svg"` lines and one or more
 * `export const name = <literal>`. The script never imports or evals the module as-is:
 *   1. import lines are parsed and removed; each imported name becomes a marker string (nothing is loaded);
 *   2. `export const` becomes an assignment to a result object;
 *   3. the remaining literal code runs in an empty node:vm context (no require, process or globals) with a timeout.
 * Image markers become "/images/<sub>" (the image.html partial resolves them from assets/images/) and the image
 * file is copied to <assets>/images/<sub> (same sub-path as Gatsby src/assets/images).
 * A file with one export is written as that value (usually an array); several exports as an object keyed by name.
 *
 * Flags: --src DIR (required) · --dest DIR (default data/landscape) · --assets DIR (default assets; image copies go
 *        to <assets>/images/…) · --images DIR (Gatsby src/assets/images; default <src>/../../assets/images) ·
 *        --dry-run · --help
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const MARK = "\u0000landscape-image:";
const IMPORT_RE = /^\s*import\s+([A-Za-z_$][\w$]*)\s+from\s+["']([^"']+)["'];?\s*$/;

/** Convert one module's source text. Returns { value, images: [{ name, from, sub }] }. */
export function convertModule(source, { file = "module.js" } = {}) {
  const images = [];
  const markers = {};
  const body = source.split(/\r?\n/).map((line) => {
    if (!/^\s*import\b/.test(line)) return line;
    const m = line.match(IMPORT_RE);
    if (!m) throw new Error(`${file}: unsupported import: ${line.trim()}`);
    const [, name, spec] = m;
    const at = spec.replace(/\\/g, "/").indexOf("assets/images/");
    if (at < 0) throw new Error(`${file}: only image imports from assets/images are supported: ${spec}`);
    const sub = spec.slice(at + "assets/images/".length);
    images.push({ name, from: spec, sub });
    markers[name] = MARK + sub;
    return "";
  }).join("\n");

  const exportsSeen = [];
  const code = body.replace(/^\s*export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm, (_, name) => {
    exportsSeen.push(name);
    return `__out[${JSON.stringify(name)}] =`;
  });
  if (/^\s*export\b/m.test(code)) throw new Error(`${file}: only "export const name = …" is supported`);
  if (!exportsSeen.length) throw new Error(`${file}: no "export const" found`);

  const sandbox = Object.assign(Object.create(null), markers, { __out: Object.create(null) });
  vm.runInNewContext(code, vm.createContext(sandbox), { filename: file, timeout: 2000 });
  const plain = JSON.parse(JSON.stringify({ ...sandbox.__out }, (_, v) => (typeof v === "string" && v.startsWith(MARK) ? `/images/${v.slice(MARK.length)}` : v)));
  const value = exportsSeen.length === 1 ? plain[exportsSeen[0]] : plain;
  return { value, images };
}

export const toJSON = (value) => `${JSON.stringify(value, null, 2)}\n`;

function writeIfChanged(file, data, dry, log) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file) : null;
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (cur && cur.equals(buf)) return false;
  log(`${dry ? "would write" : "write"} ${file}`);
  if (!dry) {
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, buf);
  }
  return true;
}

/** Convert every *.js in src. Returns { files, written, images }. */
export function run({ src, dest = "data/landscape", assets = "assets", images: imagesDir, dryRun = false, log = console.log }) {
  if (!src || !fs.existsSync(src)) throw new Error(`--src not found: ${src}`);
  const imgRoot = imagesDir || path.resolve(src, "../../assets/images");
  const files = fs.readdirSync(src).filter((f) => f.endsWith(".js")).sort();
  let written = 0;
  const copied = new Set();
  for (const f of files) {
    const { value, images } = convertModule(fs.readFileSync(path.join(src, f), "utf8"), { file: f });
    if (writeIfChanged(path.join(dest, f.replace(/\.js$/, ".json")), toJSON(value), dryRun, log)) written++;
    for (const img of images) {
      const from = path.join(imgRoot, img.sub);
      if (!fs.existsSync(from)) throw new Error(`${f}: image not found: ${from}`);
      if (writeIfChanged(path.join(assets, "images", img.sub), fs.readFileSync(from), dryRun, log)) written++;
      copied.add(img.sub);
    }
  }
  return { files, written, images: [...copied].sort() };
}

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") o.help = true;
    else if (a === "--dry-run") o.dryRun = true;
    else if (["--src", "--dest", "--assets", "--images"].includes(a)) o[a.slice(2)] = argv[++i];
    else throw new Error(`unknown argument: ${a}`);
  }
  return o;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const o = parseArgs(process.argv.slice(2));
    if (o.help || !o.src) {
      console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").match(/\/\*\*([\s\S]*?)\*\//)[1].replace(/^ \* ?/gm, "").trim());
      process.exit(o.help ? 0 : 1);
    }
    const r = run(o);
    console.log(`${r.files.length} modules, ${r.images.length} images, ${r.written} file(s) ${o.dryRun ? "to write" : "written"}`);
  } catch (e) {
    console.error(`convert-landscape: ${e.message}`);
    process.exit(1);
  }
}
