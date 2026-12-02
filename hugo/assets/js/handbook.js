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
  
    /* TOC active-heading highlight (IntersectionObserver, no ScrollSpy) */
    var links = document.querySelectorAll('.hb-toc a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {}, active = null;
    links.forEach(function (a) { byId[decodeURIComponent(a.hash.slice(1))] = a; });
    function setActive(a) {
      if (!a || a === active) return;
      if (active) { active.classList.remove('is-active'); active.removeAttribute('aria-current'); }
      a.classList.add('is-active'); a.setAttribute('aria-current', 'location');
      active = a;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(byId[e.target.id]); });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) {
      var h = document.getElementById(id);
      if (h) io.observe(h);
    });
    setActive(links[0]);
  })();