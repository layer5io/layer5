/* Cookie consent + Google Tag Manager (P2-02). Port of src/components/CookieConsent and gatsby-browser.js:
   - localStorage "cookie_consent" = "accepted" | "declined"; the banner shows while it is empty
   - footer "Cookie Settings" ([data-cookie-settings]) dispatches "open-cookie-settings", which reopens the banner
   - a choice dispatches "cookie-consent-changed" (detail = choice); declining after GTM loaded reloads the page
   - a choice made in another tab arrives through the "storage" event and is applied here too
   - GTM loads only with consent, 3.5 s after DOMContentLoaded or on the first scroll/mousemove/touchstart. */
(() => {
  const KEY = 'cookie_consent';
  const bar = document.querySelector('[data-consent]');
  const gtmId = bar?.dataset.gtm;
  const read = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
  const show = (open) => { if (bar) bar.hidden = !open; };

  const initGTM = () => {
    if (read() !== 'accepted' || window.gtmDidInit || !gtmId) return false;
    window.gtmDidInit = true;
    const s = document.createElement('script');
    s.async = true;
    s.onload = () => {
      (window.dataLayer = window.dataLayer || []).push({ event: 'gtm.js', 'gtm.start': Date.now(), 'gtm.uniqueEventId': 0 });
    };
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(s);
    return true;
  };
  const onFirstEvent = (e) => {
    initGTM();
    if (window.gtmDidInit) e.currentTarget.removeEventListener(e.type, onFirstEvent);
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(initGTM, 3500));
  ['scroll', 'mousemove', 'touchstart'].forEach((t) => document.addEventListener(t, onFirstEvent, { passive: true }));

  const applyChoice = (choice) => {
    if (choice === 'accepted') initGTM();
    else if (window.gtmDidInit) window.location.reload(); // GTM cannot be unloaded
  };
  window.addEventListener('cookie-consent-changed', (e) => applyChoice(e.detail));
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    if (e.newValue) show(false);
    applyChoice(e.newValue);
  });

  window.addEventListener('open-cookie-settings', () => { show(true); bar?.querySelector('[data-consent-choice]')?.focus(); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cookie-settings]')) window.dispatchEvent(new Event('open-cookie-settings'));
  });
  bar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-consent-choice]');
    if (!btn) return;
    const choice = btn.dataset.consentChoice;
    try { localStorage.setItem(KEY, choice); } catch (_) {}
    window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: choice }));
    show(false);
  });

  if (!read()) show(true);
})();
