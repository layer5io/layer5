#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const babel = require("@babel/core");

const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx", ".mdx"]);

function walk(directory) {
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolutePath) : [absolutePath];
  });
}

function seoElements(source, filename) {
  if (!source.includes("<SEO")) return [];

  const extension = path.extname(filename);
  const plugins = ["jsx"];
  if (extension === ".ts" || extension === ".tsx") plugins.push("typescript");

  const ast = extension === ".mdx"
    ? require("eslint-mdx").parse(source, { filePath: filename })
    : babel.parseSync(source, {
        filename,
        babelrc: false,
        configFile: false,
        parserOpts: { plugins },
      });

  const elements = [];
  babel.types.traverseFast(ast, (node) => {
    if (node.type === "JSXOpeningElement" && node.name.name === "SEO") {
      elements.push(node);
    }
  });
  return elements;
}

function findSeoOpeningTags(source, filename = "page.jsx") {
  return seoElements(source, filename).map(({ start, end }) => ({
    index: start,
    text: source.slice(start, end),
  }));
}

function findLocalSeoImages(source, filename = "page.jsx") {
  const references = [];
  for (const element of seoElements(source, filename)) {
    const prop = element.attributes.find(
      (attribute) => attribute.type === "JSXAttribute" && attribute.name.name === "image",
    );
    const value = prop?.value;
    const literal = value?.type === "JSXExpressionContainer" ? value.expression : value;
    // Babel uses StringLiteral and the MDX parser uses ESTree Literal.
    if (literal?.type !== "StringLiteral" && literal?.type !== "Literal") continue;

    const imagePath = literal.value;
    if (typeof imagePath !== "string" || !imagePath) continue;
    if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(imagePath)) continue;
    references.push({ imagePath, line: element.loc.start.line });
  }
  return references;
}

function validateSeoImages({ repoRoot, sourceRoot, assetRoots }) {
  const failures = [];

  for (const sourceFile of walk(sourceRoot)) {
    if (!sourceExtensions.has(path.extname(sourceFile))) continue;

    const source = fs.readFileSync(sourceFile, "utf8");
    const relativeSource = path.relative(repoRoot, sourceFile);

    for (const reference of findLocalSeoImages(source, sourceFile)) {
      if (!reference.imagePath.startsWith("/")) {
        failures.push(
          `${relativeSource}:${reference.line} invalid local SEO image ${reference.imagePath} (use a root-relative path backed by static or public)`,
        );
        continue;
      }

      const pathname = reference.imagePath.split(/[?#]/, 1)[0];
      const relativeAsset = path.posix
        .normalize(pathname)
        .replace(/^\/+/, "");

      if (relativeAsset.startsWith("../") || path.isAbsolute(relativeAsset)) {
        failures.push(
          `${relativeSource}:${reference.line} invalid local SEO image path ${reference.imagePath}`,
        );
        continue;
      }

      const candidates = assetRoots.map((root) => path.join(root, relativeAsset));
      const hasFile = candidates.some((candidate) =>
        fs.statSync(candidate, { throwIfNoEntry: false })?.isFile(),
      );
      if (!hasFile) {
        failures.push(
          `${relativeSource}:${reference.line} missing local SEO image ${reference.imagePath} (expected ${path.relative(repoRoot, candidates[0])} or ${path.relative(repoRoot, candidates[1])})`,
        );
      }
    }
  }

  return failures;
}

function main() {
  const repoRoot = path.resolve(__dirname, "..", "..");
  const sourceRoot = path.join(repoRoot, "src");
  const assetRoots = [
    path.join(repoRoot, "static"),
    path.join(repoRoot, "public"),
  ];
  const failures = validateSeoImages({ repoRoot, sourceRoot, assetRoots });

  if (failures.length > 0) {
    console.error("Local SEO image validation failed:");
    for (const failure of failures) {
      console.error(`- ${failure}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log("All local SEO image references resolve.");
}

if (require.main === module) {
  main();
}

module.exports = {
  findLocalSeoImages,
  findSeoOpeningTags,
  validateSeoImages,
};
