// Sistent docs table of contents (shell/toc.html). Under 751px the list collapses behind the chevron button, as on
// live; html.js CSS hides it before this runs, so there is no layout shift. Also keeps the list's scroll position
// across pages (live: sessionStorage "sistent-toc-scroll").
import { $ } from '../lib/dom.js';

const toc = $('[data-island="sistent-toc"]');
if (toc) {
  const btn = $('.sistent-toc__toggle', toc);
  const list = $('.sistent-toc__list', toc);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Hide table of contents' : 'Show table of contents');
    toc.classList.toggle('is-open', open);
  });
  try {
    const saved = Number(sessionStorage.getItem('sistent-toc-scroll'));
    if (saved) list.scrollTop = saved;
  } catch (_) { /* storage blocked */ }
  list.addEventListener('scroll', () => {
    try { sessionStorage.setItem('sistent-toc-scroll', String(list.scrollTop)); } catch (_) { /* storage blocked */ }
  }, { passive: true });
}
