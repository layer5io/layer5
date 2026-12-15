// Blog list pages and posts (partials/sections/blog). What Gatsby did in React, without a framework:
// - /blog/, category and tag pages: 10 posts per page with Previous / Next, the title search (js-search
//   PrefixIndexStrategy: every query word must start a word of the title) and the grid / list switch.
// - sidebar: collapsible Categories and Tags.
// - posts: "Copy link" in the mobile share bar.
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
  const list = document.querySelector("[data-blog-list]");
  if (list) {
    const perPage = Number(list.dataset.perPage) || 10;
    const cards = [
      ...list.querySelectorAll("[data-blog-cards] > [data-title]"),
    ];
    const wrap = list.querySelector("[data-blog-cards]");
    const pager = list.querySelector("[data-blog-pager]");
    const prev = list.querySelector("[data-blog-prev]");
    const next = list.querySelector("[data-blog-next]");
    const empty = list.querySelector("[data-blog-empty]");
    const input = list.querySelector("#blog-search");
    const titles = cards.map((c) => c.dataset.title);
    let page = 1;
    let matches = cards;

    const render = (scroll) => {
      const pages = Math.max(1, Math.ceil(matches.length / perPage));
      page = Math.min(Math.max(page, 1), pages);
      const shown = new Set(
        matches.slice((page - 1) * perPage, page * perPage),
      );
      cards.forEach((c) => {
        c.removeAttribute("data-blog-later");
        c.toggleAttribute("data-blog-off", !shown.has(c));
      });
      // Keep the visible cards in search-result order.
      matches.forEach((c) => wrap.appendChild(c));
      empty.hidden = matches.length > 0;
      pager.hidden = matches.length === 0;
      prev.disabled = page === 1;
      next.disabled = page === pages;
      if (scroll) window.scrollTo({ top: 150, left: 100, behavior: "smooth" });
    };

    const search = () => {
      matches = input.value.trim()
        ? jsSearch(titles, input.value).map((i) => cards[i])
        : cards;
      list.querySelector("[data-blog-query]").textContent = input.value;
      page = 1;
      render(false);
    };

    let timer;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(search, 500);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(timer);
        search();
      }
    });
    prev.addEventListener("click", () => {
      page -= 1;
      render(true);
    });
    next.addEventListener("click", () => {
      page += 1;
      render(true);
    });

    list.querySelectorAll("[data-view]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        wrap.classList.toggle("blog-cards--grid", view === "grid");
        wrap.classList.toggle("blog-cards--list", view === "list");
        list
          .querySelectorAll("[data-view]")
          .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      }),
    );

    render(false);
  }

  document.querySelectorAll(".blog-side__title button").forEach((btn) =>
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    }),
  );

  document.querySelectorAll("[data-blog-copy]").forEach((btn) => {
    if (!navigator.clipboard) return;
    btn.hidden = false;
    const note = btn.closest(".blog-share").querySelector("[data-blog-copied]");
    btn.addEventListener("click", () => {
      navigator.clipboard.writeText(btn.dataset.blogCopy).then(
        () => {
          note.hidden = false;
          setTimeout(() => {
            note.hidden = true;
          }, 3000);
        },
        () => {},
      );
    });
  });
})();
