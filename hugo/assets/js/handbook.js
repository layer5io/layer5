(function () {
  var nav = document.getElementById('handbook-nav');
  if (!nav) return;
  var mq = window.matchMedia('(max-width: 991.98px)');
  var btn = document.querySelector('.docs__toggle');
  var closeBtn = nav.querySelector('.docs__close');
  var scrim = document.querySelector('.docs__scrim');
  var lastFocus = null;

  /* Branch toggles: progressive enhancement */
  nav.querySelectorAll('.hb-tree__toggle').forEach(function (t) {
    var sub = document.getElementById(t.getAttribute('aria-controls'));
    if (!sub) return;
    t.hidden = false;
    sub.hidden = t.getAttribute('aria-expanded') !== 'true';
    t.addEventListener('click', function () {
      var open = t.getAttribute('aria-expanded') !== 'true';
      t.setAttribute('aria-expanded', String(open));
      sub.hidden = !open;
    });
  });

  /* Mobile drawer */
  function setDrawer(open, restoreFocus) {
    if (!btn) return;
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);

    /* Dialog semantics only while the mobile drawer is open */
    if (open) {
      nav.setAttribute('role', 'dialog');
      nav.setAttribute('aria-modal', 'true');
    } else {
      nav.removeAttribute('role');
      nav.removeAttribute('aria-modal');
    }
    if (scrim) scrim.hidden = !open;
    document.body.classList.toggle('docs-nav-open', open);
    if (open) {
      lastFocus = document.activeElement;
      var target = nav.querySelector('[aria-current="page"]') || nav.querySelector('a');
      if (target) target.focus();
    } else if (restoreFocus && lastFocus) {
      lastFocus.focus();
      lastFocus = null;
    }
  }
  if (btn) {
    btn.addEventListener('click', function () { setDrawer(btn.getAttribute('aria-expanded') !== 'true', true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false, true); });
    if (scrim) scrim.addEventListener('click', function () { setDrawer(false, true); });
    nav.addEventListener('click', function (e) {
      if (mq.matches && e.target.closest('.hb-tree__link')) setDrawer(false, false);
    });
    document.addEventListener('keydown', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setDrawer(false, true); return; }
      if (e.key === 'Tab') { /* keep focus inside the open drawer */
        var f = nav.querySelectorAll('a[href], button:not([hidden])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    mq.addEventListener('change', function () { if (!mq.matches) setDrawer(false, false); });
  }

  /* TOC active-heading highlight.
     Scroll-position based: the active heading is the last one whose top has
     passed SCROLL_LINE. A click or hash change locks the highlight briefly so
     the scroll it causes cannot override the link the user chose. */
  var links = document.querySelectorAll('.hb-toc a');
  if (!links.length) return;

  var SCROLL_LINE = 110;   /* px from viewport top; must exceed html scroll-padding-top (5rem = 80px) */
  var LOCK_MS = 700;
  var byId = {}, heads = [], active = null, lockUntil = 0, ticking = false;

  links.forEach(function (a) {
    var id = decodeURIComponent(a.hash.slice(1));
    var h = document.getElementById(id);
    if (!h) return;
    byId[id] = a;
    heads.push(h);
  });
  if (!heads.length) return;

  function setActive(a) {
    if (!a || a === active) return;
    if (active) { active.classList.remove('is-active'); active.removeAttribute('aria-current'); }
    a.classList.add('is-active');
    a.setAttribute('aria-current', 'location');
    active = a;
  }

  function update() {
    ticking = false;
    if (Date.now() < lockUntil) return;
    var cur = heads[0];
    heads.forEach(function (h) {
      if (h.getBoundingClientRect().top <= SCROLL_LINE) cur = h;
    });
    /* At the very bottom of a scrollable page, the last heading may never reach the line */
    var doc = document.documentElement;
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      cur = heads[heads.length - 1];
    }
    setActive(byId[cur.id]);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function pick(id) {
    var a = byId[id];
    if (!a) return;
    lockUntil = Date.now() + LOCK_MS;
    setActive(a);
  }

  links.forEach(function (a) {
    a.addEventListener('click', function () { pick(decodeURIComponent(a.hash.slice(1))); });
  });
  window.addEventListener('hashchange', function () {
    pick(decodeURIComponent(location.hash.slice(1)));
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* Initial state: honor a #hash in the URL, otherwise compute from scroll position */
  if (location.hash && byId[decodeURIComponent(location.hash.slice(1))]) {
    pick(decodeURIComponent(location.hash.slice(1)));
  } else {
    update();
  }
})();