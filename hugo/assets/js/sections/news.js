/* /company/news grid (layouts/news/list.html): the Coverage / Releases toggles (one at a time, click again to clear)
   and the title search, as src/sections/Company/News-grid. */
(function () {
  var bar = document.querySelector('[data-news-filters]');
  if (!bar) return;
  var root = bar.closest('section') || document;
  var cards = Array.prototype.slice.call(root.querySelectorAll('[data-item]'));
  var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-news-filter]'));
  var search = bar.querySelector('[data-search]');
  var empty = root.querySelector('[data-empty]');
  var emptyQuery = root.querySelector('[data-empty-query]');
  var active = '';
  var timer;

  function render() {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (el) {
      var ok = (!q || el.dataset.title.indexOf(q) >= 0) && (!active || el.dataset.category.indexOf(active) >= 0);
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) { empty.hidden = shown > 0; emptyQuery.textContent = search.value.trim(); }
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      active = active === b.dataset.newsFilter ? '' : b.dataset.newsFilter;
      buttons.forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.newsFilter === active)); });
      render();
    });
  });
  search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 500); });
  bar.querySelector('[data-search-focus]').addEventListener('click', function () { search.focus(); });
})();
