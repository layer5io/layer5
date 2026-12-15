/* /company/news grid (layouts/news/list.html): the Coverage / Releases toggles (one at a time, click again to clear)
   and the title search, as src/sections/Company/News-grid. */
(function () {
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
  var bar = document.querySelector("[data-news-filters]");
  if (!bar) return;
  var root = bar.closest("section") || document;
  var cards = Array.prototype.slice.call(root.querySelectorAll("[data-item]"));
  var titles = cards.map(function (el) {
    return el.dataset.title;
  });
  var buttons = Array.prototype.slice.call(
    bar.querySelectorAll("[data-news-filter]"),
  );
  var search = bar.querySelector("[data-search]");
  var empty = root.querySelector("[data-empty]");
  var emptyQuery = root.querySelector("[data-empty-query]");
  var active = "";
  var timer;

  function render() {
    var q = search.value.trim();
    var hits = q
      ? jsSearch(titles, q).map(function (i) {
          return cards[i];
        })
      : cards;
    var shown = 0;
    hits.forEach(function (el) {
      el.parentNode.appendChild(el);
    }); // search results in ranking order, like live
    cards.forEach(function (el) {
      var ok =
        hits.indexOf(el) >= 0 &&
        (!active || el.dataset.category.indexOf(active) >= 0);
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) {
      empty.hidden = shown > 0;
      emptyQuery.textContent = search.value.trim();
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      active = active === b.dataset.newsFilter ? "" : b.dataset.newsFilter;
      buttons.forEach(function (o) {
        o.setAttribute("aria-pressed", String(o.dataset.newsFilter === active));
      });
      render();
    });
  });
  search.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(render, 500);
  });
  bar
    .querySelector("[data-search-focus]")
    .addEventListener("click", function () {
      search.focus();
    });
})();
