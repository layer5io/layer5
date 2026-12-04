/* layer5.io POC — one small file, no framework. Heavy widgets load only when a page has their hook. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const base = document.documentElement.dataset.base || '/';
  const html = document.documentElement;

  /* Theme toggle (initial theme is set by the inline <head> script). Same contract as Gatsby's ThemeManager:
     localStorage "theme" = light | dark | system; while unset or "system" the page follows the OS setting. */
  const toggle = $('[data-theme-toggle]');
  const applyTheme = (mode) => {
    html.dataset.theme = mode;
    html.style.setProperty('--initial-color-mode', mode);
    window.__theme = mode;
    toggle?.setAttribute('aria-pressed', String(mode === 'dark'));
  };
  applyTheme(html.dataset.theme || 'dark');
  toggle?.addEventListener('click', () => {
    const mode = html.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(mode);
    try { localStorage.setItem('theme', mode); } catch (_) {}
  });
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
    let stored = null;
    try { stored = localStorage.getItem('theme'); } catch (_) {}
    if (!stored || stored === 'system') applyTheme(e.matches ? 'light' : 'dark');
  });

  /* {{< terminal >}} copy-to-clipboard */
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.closest('[data-terminal]')?.querySelector('code')?.innerText ?? '';
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch (_) { btn.textContent = 'Press Ctrl+C'; }
    setTimeout(() => (btn.textContent = 'Copy'), 1600);
  });

  /* Client-side filtering for integrations (replaces js-search for small catalogs) */
  $$('[data-filter-root]').forEach((root) => {
    const input = $('[data-filter-input]', root), chips = $$('[data-filter-chip]', root);
    const items = $$('[data-filter-item]', root), count = $('[data-filter-count]', root), empty = $('[data-filter-empty]', root);
    let cat = '';
    const apply = () => {
      const q = (input?.value || '').trim().toLowerCase();
      let n = 0;
      items.forEach((el) => {
        const ok = (!cat || el.dataset.category === cat) && (!q || el.dataset.name.includes(q));
        el.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = n;
      if (empty) empty.hidden = n !== 0;
    };
    input?.addEventListener('input', apply);
    chips.forEach((c) => c.addEventListener('click', () => {
      cat = c.dataset.filterChip;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      apply();
    }));
  });

  /* Pagefind search dialog — index is produced after the Hugo build (`make index`) */
  const dlg = $('#search-dialog');
  let searchReady;
  const loadSearch = () => searchReady ||= new Promise((resolve) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${base}pagefind/pagefind-ui.css` });
    const js = Object.assign(document.createElement('script'), { src: `${base}pagefind/pagefind-ui.js` });
    js.onload = () => { new window.PagefindUI({ element: '#search', showSubResults: true, showImages: false }); resolve(true); };
    js.onerror = () => { $('.search-missing', dlg).hidden = false; resolve(false); };
    document.head.append(css, js);
  });
  const openSearch = async () => { dlg?.showModal(); await loadSearch(); $('#search input')?.focus(); };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch));
  $('[data-search-close]')?.addEventListener('click', () => dlg.close());
  dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
  });

  /* Newsletter (footer). Same request as the live footer (Gatsby master MarketingForm, form "footer-subscribe"):
     POST JSON {email, company_website, interests} to data-endpoint, credentials omitted; messages match the live ones.
     Empty endpoint = demo mode. P4-02 replaces this with the shared form module. */
  $$('[data-newsletter]').forEach((form) => {
    const status = $('.form-status', form);
    const say = (text, error) => { status.textContent = text; status.setAttribute('role', error ? 'alert' : 'status'); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.elements.EMAIL || form.elements.email;
      if (!form.checkValidity()) { say('Please fill-in this field', true); email?.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) { say('Demo mode: no endpoint configured, nothing was sent.'); return; }
      const body = { email: email.value.trim(), company_website: form.elements.company_website?.value || '' };
      if (form.dataset.interests) body.interests = form.dataset.interests.split(',');
      const submit = $('[type="submit"]', form);
      submit && (submit.disabled = true);
      say('Sending…');
      try {
        const res = await fetch(endpoint, {
          method: 'POST', credentials: 'omit', body: JSON.stringify(body),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        });
        if (res.ok) { say('Thanks for subscribing.'); form.reset(); return; }
        let detail = '';
        if (res.status === 400 || res.status === 500) try { const d = await res.json(); detail = d.long_description || d.longDescription || d.short_description || d.shortDescription || ''; } catch (_) {}
        const wait = Number.parseInt(res.headers.get('Retry-After'), 10);
        say(res.status === 429 ? (wait > 0 ? `Too many submissions. Please wait ${wait} seconds and try again.` : 'Too many submissions. Please wait and try again.')
          : (typeof detail === 'string' && detail && detail.length <= 300 && !/[<>]/.test(detail)) ? detail.replace(/[\r\n]+/g, ' ').trim()
          : res.status === 400 ? 'Please check the form and try again.' : 'We could not submit this form. Please try again.', true);
      } catch (_) { say('We could not reach the server. Please try again.', true); }
      finally { submit && (submit.disabled = false); }
    });
  });

  /* Lazy widgets: loaded only when the hook exists, and only when visible */
  const lazy = (selector, loader) => {
    const els = $$(selector); if (!els.length) return;
    const io = new IntersectionObserver((entries, o) => {
      if (entries.some((x) => x.isIntersecting)) { o.disconnect(); loader(els); }
    }, { rootMargin: '200px' });
    els.forEach((el) => io.observe(el));
  };
  lazy('[data-cytoscape-graph]', async (els) => (await import(`${base}js/topology.js`)).init(els));
  lazy('[data-calendar]', async (els) => (await import(`${base}js/calendar.js`)).init(els));
})();
