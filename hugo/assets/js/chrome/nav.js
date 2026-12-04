/* Header (P2-03): desktop mega-menu (hover + keyboard), mobile drawer with focus trap, scrolled shadow.
   Markup: partials/header.html. Keys — toggle: Enter/Space (native button), ArrowDown opens + focuses the first link;
   panel: ArrowUp/ArrowDown/Home/End move, Escape closes back to the toggle; top level: ArrowLeft/ArrowRight. */
(() => {
  const header = document.querySelector('[data-site-header]');
  if (!header) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const desktop = matchMedia('(min-width: 1101px)');
  const canHover = matchMedia('(hover: hover)');

  /* Mega-menu */
  const items = $$('.nav__item.has-dropdown', header);
  const parts = (li) => ({ btn: li.querySelector('.nav__toggle'), panel: li.querySelector('.megamenu') });
  const close = (li, refocus) => {
    const { btn, panel } = parts(li);
    if (panel.hidden) return;
    panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); li.classList.remove('is-open');
    if (refocus) btn.focus();
  };
  const open = (li) => {
    items.forEach((o) => o !== li && close(o));
    const { btn, panel } = parts(li);
    panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); li.classList.add('is-open');
  };
  const links = (li) => $$('a[href]', parts(li).panel);
  let timer;
  items.forEach((li) => {
    const { btn, panel } = parts(li);
    li.addEventListener('mouseenter', () => { if (canHover.matches && desktop.matches) { clearTimeout(timer); open(li); } });
    li.addEventListener('mouseleave', () => { if (canHover.matches) timer = setTimeout(() => close(li), 120); });
    btn.addEventListener('click', () => (panel.hidden ? open(li) : close(li)));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(li); links(li)[0]?.focus(); }
      if (e.key === 'Escape') close(li, true);
    });
    panel.addEventListener('keydown', (e) => {
      const l = links(li), i = l.indexOf(document.activeElement);
      const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
      if (go !== undefined) { e.preventDefault(); l[(go + l.length) % l.length]?.focus(); }
      if (e.key === 'Escape') { e.preventDefault(); close(li, true); }
    });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) close(li); });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(li); });
  });
  const top = $$('.nav__list > li > .nav__link, .nav__list > li > .nav__toggle', header);
  top.forEach((el) => el.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    top[(top.indexOf(el) + d + top.length) % top.length].focus();
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) items.forEach((li) => close(li)); });

  /* Mobile drawer */
  const drawer = header.querySelector('[data-drawer]');
  const burger = header.querySelector('[data-drawer-open]');
  const setDrawer = (on) => {
    if (!drawer || drawer.hidden === !on) return;
    drawer.hidden = !on;
    burger.setAttribute('aria-expanded', String(on));
    document.documentElement.classList.toggle('drawer-open', on);
    (on ? drawer.querySelector(FOCUSABLE) : burger)?.focus();
  };
  burger?.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer || e.target.closest('[data-drawer-close]') || e.target.closest('a[href]')) setDrawer(false);
  });
  drawer?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); setDrawer(false); return; }
    if (e.key !== 'Tab') return;
    const f = $$(FOCUSABLE, drawer).filter((x) => x.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setDrawer(false); });
  window.addEventListener('pagehide', () => setDrawer(false));

  /* Shadow once the page scrolls (Gatsby .scrolled) */
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 50);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
