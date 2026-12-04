// /cloud-native-management/kanvas/design/: pop-out card deck (Gatsby kanvas-design-features-carousel.js).
// Clicking (or Enter/Space on) any card moves every card one step forward; the front card goes to the back.
(() => {
  const cards = [...document.querySelectorAll('.kd-popout__card[data-index]')];
  if (!cards.length) return;
  const n = cards.length;
  const rotate = () => cards.forEach((c) => {
    const i = +c.dataset.index;
    c.dataset.index = String(i === 0 ? n - 1 : i - 1);
  });
  cards.forEach((c) => {
    c.addEventListener('click', rotate);
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rotate(); }
    });
  });
})();
