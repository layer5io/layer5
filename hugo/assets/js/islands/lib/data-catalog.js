/* Catalog designs on integration pages (Gatsby Individual-Integrations/CatalogGrid.js), for the "data-widget" island.
   The card markup comes from <template data-catalog-card> (partials/sections/integrations/catalog-card.html), so the
   server-rendered fallback and the live cards are the same HTML. Pure helpers are unit tested. */

/* Same query CatalogGrid sends: first `size` published designs for the technology, with metrics. */
export const catalogURL = (src, technology, size) =>
  `${src}?technology=${encodeURIComponent(technology)}&page=0&pagesize=${size}&search=&order=&metrics=true`;

/* API pattern -> the fields a card shows (same keys as data/integrations/catalog.yaml). */
export const toDesign = (p) => ({
  id: p.id || '',
  name: p.name || '',
  class: (p.catalogData && p.catalogData.contentClass) || '',
  type: (p.catalogData && p.catalogData.type) || '',
  d: p.downloadCount | 0,
  c: p.cloneCount | 0,
  v: p.viewCount | 0,
  p: p.deploymentCount | 0,
  s: p.shareCount | 0,
});

/* Fills a cloned card element with design d; link is the catalog page prefix (params.cloud.catalog_design_url). */
export function fillCard(card, d, link) {
  card.href = link + d.id;
  card.querySelectorAll('[data-f]').forEach((el) => {
    const k = el.dataset.f;
    if (k === 'class') {
      el.textContent = d.class;
      el.dataset.class = d.class;
      el.parentElement.hidden = !d.class;
    } else if (k in d) {
      el.textContent = String(d[k]);
    }
  });
  return card;
}
