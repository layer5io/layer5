/* Pure helpers of the search island (assets/js/islands/search.js), unit-tested in scripts/test/search.test.mjs. */

/* Pagefind excerpts are text with <mark> around the matches. Keep <mark>, drop any other tag. */
export const cleanExcerpt = (html = "") =>
  String(html).replace(/<(?!\/?mark>)[^>]*>/g, "");

/* The text of the role=status line, announced to screen readers after every search. */
export function statusText(query, count, section = "") {
  if (!query)
    return "Type to search blog posts, news, resources, integrations, the handbook and more.";
  const where = section ? ` in ${section}` : "";
  if (!count) return `No results for “${query}”${where}.`;
  return `${count} result${count === 1 ? "" : "s"} for “${query}”${where}.`;
}

/* Section chips from a Pagefind response's `filters` ({ section: { Blog: 12, … } }): [value, label, count] for every
   section with results, most results first (ties alphabetical); `total` is the unfiltered result count. */
export function sectionCounts(filters, total) {
  const sections = Object.entries((filters && filters.section) || {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, n]) => [name, name, n]);
  return { total, sections };
}
