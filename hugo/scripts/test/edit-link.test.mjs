// "Edit this page" links (#8664): verify params.edit defaults and check that every generated edit target
// (front matter source_path when enabled, else <content_dir>/<relPath>, plus fallback <layouts_dir>) exists
// in the repository tree.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hugoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const repoRoot = path.resolve(hugoRoot, "..");

function readEditConfig() {
  const src = fs.readFileSync(path.join(hugoRoot, "hugo.yaml"), "utf8");
  const block = /\n {2}edit:\n((?: {4}.*\n?)*)/.exec(src)?.[1] ?? "";
  const val = (key) => {
    const m = new RegExp(`^\\s{4}${key}:\\s*(.+)$`, "m").exec(block);
    return m ? m[1].replace(/#.*$/, "").trim().replace(/^["']|["']$/g, "") : undefined;
  };
  return {
    branch: val("branch"),
    content_dir: val("content_dir"),
    layouts_dir: val("layouts_dir"),
    use_source_path: val("use_source_path") === "true",
  };
}

function* markdownFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownFiles(full);
    else if (entry.name.endsWith(".md")) yield full;
  }
}

function readSourcePath(file) {
  const head = fs.readFileSync(file, "utf8").slice(0, 2000);
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(head)?.[1];
  if (!fm) return null;
  const m = /^source_path:\s*(.+)$/m.exec(fm);
  return m ? m[1].trim().replace(/^["']|["']$/g, "").replace(/^\/+/, "") : null;
}

test("params.edit keeps pre-cutover defaults and templates read config instead of hardcoding paths", () => {
  const cfg = readEditConfig();
  assert.deepEqual(cfg, {
    branch: "master",
    content_dir: "hugo/content",
    layouts_dir: "hugo/layouts",
    use_source_path: true,
  });

  const editPartial = fs.readFileSync(path.join(hugoRoot, "layouts/partials/edit-link.html"), "utf8");
  const footerPartial = fs.readFileSync(path.join(hugoRoot, "layouts/partials/footer.html"), "utf8");
  assert.match(editPartial, /site\.Params\.edit/);
  assert.match(editPartial, /blob\/\{\{ \$branch \}\}\/\{\{ \. \}\}/);
  assert.match(footerPartial, /site\.Params\.edit/);
  assert.match(footerPartial, /tree\/\{\{ \$editBranch \}\}\/\{\{ \$layoutsDir \}\}/);
});

test("every generated \"Edit this page\" target resolves to an existing file or directory in the repo", () => {
  const cfg = readEditConfig();
  const contentRoot = path.join(hugoRoot, "content");
  const missing = [];
  let checked = 0;

  for (const file of markdownFiles(contentRoot)) {
    checked++;
    const rel = path.relative(contentRoot, file).split(path.sep).join("/");
    const sp = cfg.use_source_path ? readSourcePath(file) : null;
    const target = sp || [cfg.content_dir.replace(/^\/+|\/+$/g, ""), rel].filter(Boolean).join("/");
    if (!fs.existsSync(path.join(repoRoot, target))) {
      missing.push(`${rel} -> ${target}`);
    }
  }

  assert.ok(checked > 0, "expected markdown content files");
  assert.deepEqual(missing, []);

  const layoutsTarget = cfg.layouts_dir.replace(/^\/+|\/+$/g, "");
  assert.ok(fs.existsSync(path.join(repoRoot, layoutsTarget)), `missing fallback layouts dir ${layoutsTarget}`);
});
