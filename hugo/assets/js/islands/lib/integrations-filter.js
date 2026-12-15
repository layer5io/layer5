/* Pure filtering & prefix TF-IDF search helpers for the homepage integrations-grid island.
   Matches src/sections/Meshery/Meshery-integrations/IntegrationsGrid.js and assets/js/sections/integrations.js. */

export function searchTitles(titles, query) {
  const words = (s) =>
    String(s)
      .toLowerCase()
      .split(/[^a-zа-яё0-9\-']+/i)
      .filter(Boolean);
  const q = words(String(query || "").trim());
  if (!q.length) return [];
  const docs = titles.map(words);
  const tf = (d, w) => d.filter((t) => t.lastIndexOf(w, 0) === 0).length;
  const idf = q.map(
    (w) =>
      1 + Math.log(docs.length / (1 + docs.filter((d) => tf(d, w) > 0).length)),
  );
  return docs
    .map((d, i) => {
      let s = 0;
      for (let k = 0; k < q.length; k++) {
        const f = tf(d, q[k]);
        if (!f) return null;
        s += f * idf[k];
      }
      return { i, s };
    })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.i);
}

export function toggleCategory(selected, category) {
  const next = new Set(selected);
  if (!category) {
    next.clear();
  } else if (next.has(category)) {
    next.delete(category);
  } else {
    next.add(category);
  }
  return next;
}

export function filterIntegrations(
  items,
  { query = "", selected = new Set(), limit = 0 } = {},
) {
  const q = String(query).trim();
  let matched;
  if (q) {
    const indices = searchTitles(
      items.map((item) => item.t),
      q,
    );
    matched = indices.map((i) => items[i]);
  } else if (selected.size > 0) {
    matched = items.filter((item) => selected.has(item.c));
  } else {
    matched = items;
  }
  return limit > 0 ? matched.slice(0, limit) : matched;
}
