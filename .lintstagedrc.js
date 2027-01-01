module.exports = {
  // Lint & Prettify TS and JS files - only the staged files
  "**/*.(ts|tsx|js|jsx)": (filenames) => [
    `cross-env NODE_ENV=test npx eslint --fix --max-warnings=0 --no-warn-ignored ${filenames.map((f) => `'${f.replace(/'/g, "'\\''")}'`).join(" ")}`,
    `npx prettier --write ${filenames.map((f) => `'${f.replace(/'/g, "'\\''")}'`).join(" ")}`,
  ],

  // Lint MDX files. No --max-warnings here, so unused imports in existing posts
  // do not block a commit.
  "**/*.mdx": (filenames) =>
    `npx eslint ${filenames.map((f) => `'${f.replace(/'/g, "'\\''")}'`).join(" ")}`,

  // Prettify only Markdown and JSON files
  "**/*.(md|json)": (filenames) =>
    `npx prettier --write ${filenames.map((f) => `'${f.replace(/'/g, "'\\''")}'`).join(" ")}`,
};
