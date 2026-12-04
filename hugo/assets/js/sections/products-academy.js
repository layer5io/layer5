/* products-academy.js: /products/academy/ pop-out feature cards (Gatsby AcademyFeaturesCarousel.js). Clicking any
   card moves every card one place forward, as the React state did: index 0 → last, the others → index - 1; the card
   at index 0 is open. The static HTML is the first state. Phase 4 island: data-island="academy-features". */
(() => {
  document.querySelectorAll('[data-island="academy-features"]').forEach((root) => {
    const cards = [...root.querySelectorAll('.academy__pop')];
    const n = cards.length;
    const next = () => cards.forEach((c) => {
      const i = +c.dataset.i;
      const j = i === 0 ? n - 1 : i - 1;
      c.dataset.i = j;
      c.classList.toggle('is-active', j === 0);
    });
    cards.forEach((c) => {
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', `${c.querySelector('h3').textContent}: show the next feature`);
      c.addEventListener('click', next);
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    });
  });
})();
