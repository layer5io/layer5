/* Content behaviors: code-block copy, inline-quote reveal, 404 messages (P2-05/P2-06/P2-07).
   Theme-aware images need no JS: CSS on [data-theme] picks the light or dark <img> (P2-06). */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Copy text for a code block: drop trailing blank lines and a leading "$ " prompt on each line that has one. */
  const copyText = (text) => text.replace(/(?:\r?\n[^\S\r\n]*)+$/, '').split('\n').map((l) => l.replace(/^\$ /, '')).join('\n');
  window.l5CopyText = copyText; // exposed for tests and the shortcode gallery

  const writeClipboard = async (str) => {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(str);
    const ta = Object.assign(document.createElement('textarea'), { value: str, readOnly: true });
    ta.style.cssText = 'position:absolute;left:-9999px';
    document.body.append(ta);
    try { ta.select(); if (!document.execCommand('copy')) throw new Error('copy rejected'); } finally { ta.remove(); }
  };

  /* Copy button on every fenced code block (```lang → .highlight pre, plain → pre > code). {{< terminal >}} has its own. */
  $$('pre > code').forEach((code) => {
    const pre = code.parentElement;
    if (pre.closest('.terminal, [data-no-copy]')) return;
    let box = pre.parentElement;
    if (!box.classList.contains('highlight')) {
      box = document.createElement('div');
      pre.before(box); box.append(pre);
    }
    box.classList.add('l5-code');
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'l5-code__copy', textContent: 'Copy' });
    btn.setAttribute('aria-live', 'polite');
    let timer;
    btn.addEventListener('click', async () => {
      try { await writeClipboard(copyText(code.innerText)); btn.textContent = 'Copied!'; }
      catch (_) { btn.textContent = 'Copy failed'; }
      clearTimeout(timer); timer = setTimeout(() => (btn.textContent = 'Copy'), 1500);
    });
    box.prepend(btn);
  });

  /* {{< blockquote variant="inline" >}}: the gradient border flips while the quote is in view (InlineQuotes). */
  const quotes = $$('[data-inview]');
  if (quotes.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-inview', e.isIntersecting)), { threshold: 0.5 });
    quotes.forEach((q) => io.observe(q));
  }

  /* <select data-nav-select>: picking an option opens its URL (program year picker, hooks/programs/header.html). */
  $$('select[data-nav-select]').forEach((s) => s.addEventListener('change', () => { if (s.value) location.assign(s.value); }));

  /* 404: random message, "Show another message", and a prefilled "Report Broken Link" issue (src/sections/404). */
  const nf = document.querySelector('[data-404]');
  if (nf) {
    const msgs = JSON.parse(nf.dataset['404']);
    const show = () => {
      const [h, b] = msgs[Math.floor(Math.random() * msgs.length)];
      nf.querySelector('[data-404-headline]').textContent = h;
      nf.querySelector('[data-404-body]').textContent = b;
    };
    show();
    document.getElementById('show-another-message')?.addEventListener('click', show);
    const clean = (u) => { try { const x = new URL(u); return x.origin + x.pathname; } catch (_) { return 'Unknown'; } };
    const ua = navigator.userAgent || '';
    const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Unknown Browser';
    const report = nf.querySelector('[data-404-report]');
    const body = '### Description\n\nBroken link encountered on the Layer5 website.\n\n'
      + `- Broken URL: ${clean(location.href)}\n- Referrer: ${document.referrer ? clean(document.referrer) : 'Direct / Bookmark'}\n\n`
      + '### Expected Behavior\n\nThe requested page should resolve successfully instead of returning a 404 page.\n\n'
      + `### Screenshots\n\nN/A\n\n### Environment:\n- Host OS: ${navigator.platform || 'Unknown OS'}\n- Browser: ${browser}\n`;
    report.href += `&title=${encodeURIComponent('[404] Broken Link Found')}&body=${encodeURIComponent(body)}`;
    report.addEventListener('click', (e) => {
      if (!document.referrer && !confirm('It looks like you may have accessed this page directly. If you manually entered the URL, please double-check it before reporting a broken link.\n\nDo you still want to continue?')) e.preventDefault();
    });
  }
})();
