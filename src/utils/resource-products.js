const productNames = (value) =>
  new Set(
    (value || "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );

const matchesProduct = (value, selected) => {
  if (!value) return false;
  const names = productNames(value);
  return selected.some((product) => names.has(product));
};

// Gatsby groups by the whole frontmatter string, e.g. "Kanvas, Meshery".
const countProducts = (groups) => {
  const counts = new Map();
  for (const { fieldValue, totalCount } of groups) {
    for (const name of productNames(fieldValue)) {
      counts.set(name, (counts.get(name) || 0) + totalCount);
    }
  }
  return counts;
};

module.exports = { matchesProduct, countProducts };
