/* /resources hub (layouts/resources/list.html): filters, sort, title search and the 12-per-page pager.
   Port of src/pages/resources/index.js + sections/Resources/Resources-grid. Within one group (Type, Product, …) the
   checked values are OR'ed; groups are AND'ed. URL state like live: ?filter=<value> (repeatable) and ?q=<text>. */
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
  var hub = document.querySelector("[data-resources-hub]");
  if (!hub) return;
  var PER_PAGE = 12;
  var grid = hub.querySelector("[data-items]");
  var items = Array.prototype.slice.call(grid.querySelectorAll("[data-item]"));
  var order = items.slice(); // server order = newest first
  var titles = order.map(function (el) {
    return el.dataset.title;
  });
  var boxes = Array.prototype.slice.call(
    hub.querySelectorAll("[data-filters] input[type=checkbox]"),
  );
  var clearBtn = hub.querySelector("[data-filters-clear]");
  var search = hub.querySelector("[data-search]");
  var sortSel = hub.querySelector("[data-sort]");
  var empty = hub.querySelector("[data-empty]");
  var pager = hub.querySelector("[data-pager]");
  var prev = hub.querySelector("#rn-prev");
  var next = hub.querySelector("#rn-next");
  var page = 1;
  var timer;

  function selected() {
    var by = {};
    boxes.forEach(function (b) {
      if (b.checked)
        (by[b.dataset.field] = by[b.dataset.field] || []).push(b.value);
    });
    return by;
  }

  function writeUrl() {
    var params = new URLSearchParams(location.search);
    params.delete("filter");
    boxes.forEach(function (b) {
      if (b.checked) params.append("filter", b.value);
    });
    var q = search.value.trim();
    if (q) params.set("q", q);
    else params.delete("q");
    var qs = params.toString();
    history.replaceState(
      history.state,
      "",
      location.pathname + (qs ? "?" + qs : "") + location.hash,
    );
  }

  function render() {
    var by = selected();
    var fields = Object.keys(by);
    var q = search.value.trim();
    var sort = sortSel.value;
    var hits =
      q &&
      jsSearch(titles, q).map(function (i) {
        return order[i];
      });
    // Live's "Recent" sort compares a date its query never loads, so search results stay in js-search ranking order.
    var list = (hits || order).filter(function (el) {
      return fields.every(function (f) {
        return by[f].indexOf(el.dataset[f]) >= 0;
      });
    });
    if (sort === "oldest") {
      list = list.slice().reverse();
    } else if (sort !== "recent") {
      list = list.slice().sort(function (a, b) {
        var c = a
          .querySelector(".rn-card__title")
          .textContent.localeCompare(
            b.querySelector(".rn-card__title").textContent,
          );
        return sort === "az" ? c : -c;
      });
    }
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    var start = (page - 1) * PER_PAGE;
    items.forEach(function (el) {
      el.hidden = true;
    });
    list.forEach(function (el, i) {
      grid.appendChild(el); // keep DOM order = display order
      el.hidden = i < start || i >= start + PER_PAGE;
    });
    empty.hidden = list.length > 0;
    pager.hidden = list.length === 0;
    prev.disabled = page === 1;
    next.disabled = page === pages;
    clearBtn.hidden = fields.length === 0;
  }

  function go(n) {
    page = n;
    render();
    window.scrollTo({ top: 200, left: 100, behavior: "smooth" });
  }

  // Initial state from the URL (?filter=a&filter=b or ?filter=a,b; ?q=text).
  var params = new URLSearchParams(location.search);
  var wanted = [];
  params.getAll("filter").forEach(function (v) {
    v.split(",").forEach(function (s) {
      s = s.trim();
      if (s) wanted.push(s);
    });
  });
  boxes.forEach(function (b) {
    b.checked = wanted.indexOf(b.value) >= 0;
  });
  search.value = params.get("q") || "";

  boxes.forEach(function (b) {
    b.addEventListener("change", function () {
      page = 1;
      render();
      writeUrl();
    });
  });
  clearBtn.addEventListener("click", function () {
    boxes.forEach(function (b) {
      b.checked = false;
    });
    page = 1;
    render();
    writeUrl();
  });
  search.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      page = 1;
      render();
      writeUrl();
    }, 500);
  });
  hub
    .querySelector("[data-search-focus]")
    .addEventListener("click", function () {
      search.focus();
    });
  sortSel.addEventListener("change", function () {
    page = 1;
    render();
  });
  prev.addEventListener("click", function () {
    go(page - 1);
  });
  next.addEventListener("click", function () {
    go(page + 1);
  });

  // Mobile "Filters" toggle and the per-group expanders.
  var filters = hub.querySelector("[data-filters]");
  var toggle = hub.querySelector("[data-filters-toggle]");
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    filters.classList.toggle("rn-filters--open", open);
  });
  Array.prototype.forEach.call(
    hub.querySelectorAll("[data-group-toggle]"),
    function (btn) {
      btn.addEventListener("click", function () {
        btn.setAttribute(
          "aria-expanded",
          String(btn.getAttribute("aria-expanded") !== "true"),
        );
      });
    },
  );

  render();
})();
