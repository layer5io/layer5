/* Kanvas modes (Gatsby sections/Kanvas/kanvas-modes.js): clicking a mode's screenshot toggles it between normal and
   enlarged (scale 1.9, 1.1 below 1199px). The screenshot is a toggle button for keyboard users too. */
import { $$ } from './lib/dom.js';

$$('[data-island="kanvas-modes"] .kanvas-modes__content img').forEach((img) => {
  img.classList.add('kanvas-modes__zoom');
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-pressed', 'false');
  img.setAttribute('aria-label', `Enlarge ${img.alt || 'screenshot'}`);
  const toggle = () => {
    const big = img.getAttribute('aria-pressed') !== 'true';
    img.setAttribute('aria-pressed', String(big));
    img.classList.toggle('is-big', big);
  };
  img.addEventListener('click', toggle);
  img.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});
