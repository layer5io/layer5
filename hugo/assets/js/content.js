/* Content behavior main.js does not cover: the copy button on fenced code blocks (P2-05). Loaded by partials/scripts.html. Theme-aware images need no JS: CSS on [data-theme] picks the <img> (P2-06). */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Copy text for a code block: drop trailing blank lines and a leading "$ " prompt on each line that has one. */
  const copyText = (text) =>
    text
      .replace(/(?:\r?\n[^\S\r\n]*)+$/, "")
      .split("\n")
      .map((l) => l.replace(/^\$ /, ""))
      .join("\n");
  window.l5CopyText = copyText; // exposed for tests and the shortcode gallery

  const writeClipboard = async (str) => {
    if (navigator.clipboard?.writeText)
      return navigator.clipboard.writeText(str);
    const ta = Object.assign(document.createElement("textarea"), {
      value: str,
      readOnly: true,
    });
    ta.style.cssText = "position:absolute;left:-9999px";
    document.body.append(ta);
    try {
      ta.select();
      if (!document.execCommand("copy")) throw new Error("copy rejected");
    } finally {
      ta.remove();
    }
  };

  /* Copy button on every fenced code block (```lang → .highlight pre, plain → pre > code). {{< terminal >}} has its own. */
  $$("pre > code").forEach((code) => {
    const pre = code.parentElement;
    if (pre.closest(".terminal, [data-no-copy]")) return;
    let box = pre.parentElement;
    if (!box.classList.contains("highlight")) {
      box = document.createElement("div");
      pre.before(box);
      box.append(pre);
    }
    box.classList.add("l5-code");
    const btn = Object.assign(document.createElement("button"), {
      type: "button",
      className: "l5-code__copy",
      textContent: "Copy",
    });
    btn.setAttribute("aria-live", "polite");
    let timer;
    btn.addEventListener("click", async () => {
      try {
        await writeClipboard(copyText(code.innerText));
        btn.textContent = "Copied!";
      } catch (_) {
        btn.textContent = "Copy failed";
      }
      clearTimeout(timer);
      timer = setTimeout(() => (btn.textContent = "Copy"), 1500);
    });
    box.prepend(btn);
  });
})();
