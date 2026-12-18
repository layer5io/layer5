/* Meshery integrations (P3-06): honeycomb height, category chips and search (the How it Works
   slider is the carousel island).
   Markup: layouts/partials/sections/integrations/*. Rules from src/sections/Meshery/Meshery-integrations/IntegrationsGrid.js:
   - chips toggle; several categories can be selected; none selected = All; clicking All clears the others;
   - search matches when every query word is a prefix of a word in the title (js-search PrefixIndexStrategy), ignores
     the categories and hides the chips while there is a query. ?category=<name> preselects a category on the list page. */
(() => {
  /* js-search:start (P4 search) — the list search of src/utils/usedataList.js (js-search PrefixIndexStrategy,
     LowerCaseSanitizer, TfIdfSearchIndex over the title): indexes of the titles where every query word starts a word,
     best TF-IDF score first, ties in list order. The same block is in blog.js, news.js, resources.js and
     integrations.js; scripts/test/search.test.mjs checks they match. */
  function jsSearch(titles, query) {
    var words = function (s) {
      return String(s)
        .toLowerCase()
        .split(/[^a-zа-яё0-9\-']+/i)
        .filter(Boolean);
    };
    var q = words(query.trim());
    if (!q.length) return [];
    var docs = titles.map(words);
    var tf = function (d, w) {
      return d.filter(function (t) {
        return t.lastIndexOf(w, 0) === 0;
      }).length;
    };
    var idf = q.map(function (w) {
      return (
        1 +
        Math.log(
          docs.length /
            (1 +
              docs.filter(function (d) {
                return tf(d, w) > 0;
              }).length),
        )
      );
    });
    return docs
      .map(function (d, i) {
        var s = 0;
        for (var k = 0; k < q.length; k++) {
          var f = tf(d, q[k]);
          if (!f) return null;
          s += f * idf[k];
        }
        return { i: i, s: s };
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return b.s - a.s;
      })
      .map(function (r) {
        return r.i;
      });
  }
  /* js-search:end */

  /* Honeycomb: the float + shape-outside pattern needs an explicit height (Honeycomb.js layoutHoneycomb). */
  const layout = (ul) => {
    const items = [...ul.children].filter((li) => !li.hidden);
    if (!items.length) {
      ul.style.height = "";
      return;
    }
    const hex =
      parseFloat(getComputedStyle(ul).getPropertyValue("--hex-size")) || 150;
    ul.style.height = `${items.length * hex * 1.3 + hex}px`;
    const top = ul.getBoundingClientRect().top;
    let max = 0;
    items.forEach((li) => {
      max = Math.max(max, li.getBoundingClientRect().bottom - top);
    });
    ul.style.height = `${Math.ceil(max)}px`;
  };

  document.querySelectorAll("[data-ig-grid]").forEach((grid) => {
    const ul = grid.querySelector("[data-ig-honeycomb]");
    const items = [...ul.querySelectorAll("[data-ig-item]")];
    const chips = [...grid.querySelectorAll("button[data-ig-cat]")];
    const input = grid.querySelector("[data-ig-search]");
    const empty = grid.querySelector("[data-ig-empty]");
    const track = grid.querySelector("[data-ig-track]");
    const prev = grid.querySelector("[data-ig-prev]");
    const next = grid.querySelector("[data-ig-next]");
    const titles = items.map((li) => li.dataset.igTitle);
    let selected = new Set(
      chips
        .filter((c) => c.dataset.igCat && c.classList.contains("is-selected"))
        .map((c) => c.dataset.igCat),
    );

    const apply = () => {
      const q = input.value.trim();
      const hits = q ? jsSearch(titles, q).map((i) => items[i]) : null;
      grid.classList.toggle("ig-grid--searching", !!q);
      (hits || items).forEach((li) => ul.appendChild(li)); // search results in ranking order, like live
      let n = 0;
      items.forEach((li) => {
        const ok = hits
          ? hits.includes(li)
          : selected.size === 0 || selected.has(li.dataset.igCategory);
        li.hidden = !ok;
        if (ok) n++;
      });
      empty.hidden = !(q.length && n === 0);
      chips.forEach((c) => {
        const on = c.dataset.igCat
          ? selected.has(c.dataset.igCat)
          : selected.size === 0;
        c.classList.toggle("is-selected", on);
        c.setAttribute("aria-pressed", String(on));
      });
      layout(ul);
    };

    chips.forEach((c) =>
      c.addEventListener("click", () => {
        const cat = c.dataset.igCat;
        if (!cat) selected.clear();
        else if (selected.has(cat)) selected.delete(cat);
        else selected.add(cat);
        apply();
      }),
    );

    let timer;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(apply, 250);
    });
    grid
      .querySelector("[data-ig-search-form]")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        input.focus();
        apply();
      });

    const arrows = () => {
      prev.disabled = track.scrollLeft <= 1;
      next.disabled =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    };
    prev.addEventListener("click", () =>
      track.scrollBy({ left: -track.clientWidth * 0.6 }),
    );
    next.addEventListener("click", () =>
      track.scrollBy({ left: track.clientWidth * 0.6 }),
    );
    track.addEventListener("scroll", arrows, { passive: true });

    if (!grid.hasAttribute("data-ig-related")) {
      const params = new URLSearchParams(location.search);
      const want = params.get("category");
      const chip = want && chips.find((c) => c.dataset.igCat === want);
      if (chip) {
        selected = new Set([want]);
        chip.scrollIntoView({ block: "nearest", inline: "center" });
      }
      const q = params.get("q");
      if (q && input) input.value = q;
    }

    apply();
    arrows();

    new MutationObserver(() =>
      requestAnimationFrame(() => {
        layout(ul);
        arrows();
      }),
    ).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    let lastW = 0;
    new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w !== lastW) {
        lastW = w;
        layout(ul);
        arrows();
      }
    }).observe(ul);

    /* Lazy images do not change cell size, but web fonts can shift the grid's top; relayout once everything loaded. */
    addEventListener("load", () => layout(ul));
  });
})();
