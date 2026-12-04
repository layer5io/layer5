/* Meshery integrations (P3-06): honeycomb height, category chips, search and the How it Works slider.
   Markup: layouts/partials/sections/integrations/*. Rules from src/sections/Meshery/Meshery-integrations/IntegrationsGrid.js:
   - chips toggle; several categories can be selected; none selected = All; clicking All clears the others;
   - search matches when every query word is a prefix of a word in the title (js-search PrefixIndexStrategy), ignores
     the categories and hides the chips while there is a query. ?category=<name> preselects a category on the list page. */
(() => {
  const words = (s) => s.toLowerCase().split(/[^a-z0-9\-']+/).filter(Boolean);

  /* Honeycomb: the float + shape-outside pattern needs an explicit height (Honeycomb.js layoutHoneycomb). */
  const layout = (ul) => {
    const items = [...ul.children].filter((li) => !li.hidden);
    if (!items.length) { ul.style.height = ''; return; }
    const hex = parseFloat(getComputedStyle(ul).getPropertyValue('--hex-size')) || 150;
    ul.style.height = `${items.length * hex * 1.3 + hex}px`;
    const top = ul.getBoundingClientRect().top;
    let max = 0;
    items.forEach((li) => { max = Math.max(max, li.getBoundingClientRect().bottom - top); });
    ul.style.height = `${Math.ceil(max)}px`;
  };

  document.querySelectorAll('[data-ig-grid]').forEach((grid) => {
    const ul = grid.querySelector('[data-ig-honeycomb]');
    const items = [...ul.querySelectorAll('[data-ig-item]')];
    const chips = [...grid.querySelectorAll('button[data-ig-cat]')];
    const input = grid.querySelector('[data-ig-search]');
    const empty = grid.querySelector('[data-ig-empty]');
    const track = grid.querySelector('[data-ig-track]');
    const prev = grid.querySelector('[data-ig-prev]');
    const next = grid.querySelector('[data-ig-next]');
    const titles = new Map(items.map((li) => [li, words(li.dataset.igTitle)]));
    let selected = new Set(chips.filter((c) => c.dataset.igCat && c.classList.contains('is-selected')).map((c) => c.dataset.igCat));

    const apply = () => {
      const q = words(input.value.trim());
      grid.classList.toggle('ig-grid--searching', q.length > 0);
      let n = 0;
      items.forEach((li) => {
        const ok = q.length
          ? q.every((w) => titles.get(li).some((t) => t.startsWith(w)))
          : selected.size === 0 || selected.has(li.dataset.igCategory);
        li.hidden = !ok;
        if (ok) n++;
      });
      empty.hidden = !(q.length && n === 0);
      chips.forEach((c) => {
        const on = c.dataset.igCat ? selected.has(c.dataset.igCat) : selected.size === 0;
        c.classList.toggle('is-selected', on);
        c.setAttribute('aria-pressed', String(on));
      });
      layout(ul);
    };

    chips.forEach((c) => c.addEventListener('click', () => {
      const cat = c.dataset.igCat;
      if (!cat) selected.clear();
      else if (selected.has(cat)) selected.delete(cat);
      else selected.add(cat);
      apply();
    }));

    let timer;
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 250); });
    grid.querySelector('[data-ig-search-form]').addEventListener('submit', (e) => { e.preventDefault(); input.focus(); apply(); });

    const arrows = () => {
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth * 0.6 }));
    next.addEventListener('click', () => track.scrollBy({ left: track.clientWidth * 0.6 }));
    track.addEventListener('scroll', arrows, { passive: true });

    if (!grid.hasAttribute('data-ig-related')) {
      const want = new URLSearchParams(location.search).get('category');
      const chip = want && chips.find((c) => c.dataset.igCat === want);
      if (chip) { selected = new Set([want]); chip.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    }

    apply();
    arrows();
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(ul); arrows(); }, 150); });
    /* Lazy images do not change cell size, but web fonts can shift the grid's top; relayout once everything loaded. */
    addEventListener('load', () => layout(ul));
  });

  /* How it Works slider (react-slick: arrows, dots, autoplay 4 s, pause on hover). */
  document.querySelectorAll('[data-ig-slider]').forEach((slider) => {
    const slides = [...slider.querySelectorAll('[data-ig-slide]')];
    const dots = [...slider.querySelectorAll('[data-ig-dot]')];
    if (slides.length < 2) return;
    let i = 0;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.hidden = k !== i; });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    };
    slider.querySelector('[data-ig-slide-prev]').addEventListener('click', () => show(i - 1));
    slider.querySelector('[data-ig-slide-next]').addEventListener('click', () => show(i + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => show(k)));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let paused = false;
    slider.addEventListener('mouseenter', () => { paused = true; });
    slider.addEventListener('mouseleave', () => { paused = false; });
    slider.addEventListener('focusin', () => { paused = true; });
    slider.addEventListener('focusout', () => { paused = false; });
    setInterval(() => { if (!paused && !document.hidden) show(i + 1); }, 4000);
  });
})();
