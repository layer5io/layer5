// /cloud-native-management/kanvas/ — Gatsby TeaserModal: open the teaser video when the URL has ?teaser=play.
(() => {
  const dialog = document.querySelector('[data-kanvas-teaser]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const frame = dialog.querySelector('iframe');
  const close = () => {
    dialog.close();
  };
  dialog.addEventListener('close', () => { if (frame) frame.removeAttribute('src'); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.querySelector('[data-kanvas-teaser-close]')?.addEventListener('click', close);
  if (new URLSearchParams(window.location.search).get('teaser') === 'play') {
    if (frame && frame.dataset.src) frame.src = frame.dataset.src;
    dialog.showModal();
  }
})();
