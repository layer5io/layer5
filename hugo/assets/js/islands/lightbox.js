/* Lightbox (Gatsby simple-react-lightbox SRLWrapper): every image inside a [data-island="lightbox"] root opens in a
   modal <dialog> gallery of that root's images, with the alt text as caption, prev/next buttons, arrow keys,
   thumbnails, and Esc / backdrop click to close. showModal() traps focus; focus returns to the image on close.
   Images inside links to pages keep their link (SRL hijacked those too and spun forever). */
import { $$, reducedMotion } from "./lib/dom.js";
import { itemSource, wrapIndex } from "./lib/media.js";

const visible = (el) => el.getClientRects().length > 0;
const icon = (d) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path fill="currentColor" d="${d}"/></svg>`;
const ICONS = {
  close:
    "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  prev: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  next: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
};

let dialog;
let state = { items: [], index: 0, opener: null };

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "l5-lb";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML = `
    <div class="l5-lb__bar"><span class="l5-lb__count" aria-live="polite"></span>
      <button type="button" class="l5-lb__btn l5-lb__close" aria-label="Close">${icon(ICONS.close)}</button></div>
    <button type="button" class="l5-lb__btn l5-lb__prev" aria-label="Previous image">${icon(ICONS.prev)}</button>
    <figure class="l5-lb__figure"><img class="l5-lb__img" alt=""><figcaption class="l5-lb__caption"></figcaption></figure>
    <button type="button" class="l5-lb__btn l5-lb__next" aria-label="Next image">${icon(ICONS.next)}</button>
    <div class="l5-lb__thumbs" role="group" aria-label="Thumbnails"></div>`;
  document.body.append(dialog);
  dialog
    .querySelector(".l5-lb__close")
    .addEventListener("click", () => dialog.close());
  dialog
    .querySelector(".l5-lb__prev")
    .addEventListener("click", () => show(state.index - 1));
  dialog
    .querySelector(".l5-lb__next")
    .addEventListener("click", () => show(state.index + 1));
  dialog.querySelector(".l5-lb__thumbs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) show(+b.dataset.i);
  });
  // A click on the backdrop or the empty stage closes it, like SRL; clicks on the image or controls don't.
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.classList.contains("l5-lb__figure"))
      dialog.close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      show(state.index - 1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      show(state.index + 1);
    }
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("l5-lb-open");
    const { opener } = state;
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
}

function show(i) {
  const n = state.items.length;
  state.index = wrapIndex(i, 0, n);
  const item = state.items[state.index];
  const img = dialog.querySelector(".l5-lb__img");
  img.src = item.src;
  img.alt = item.alt;
  dialog.querySelector(".l5-lb__caption").textContent = item.alt;
  dialog.querySelector(".l5-lb__count").textContent =
    n > 1 ? `${state.index + 1} / ${n}` : "";
  dialog
    .querySelectorAll("[data-i]")
    .forEach((b) =>
      b.setAttribute("aria-current", String(+b.dataset.i === state.index)),
    );
}

function open(root, img) {
  if (!dialog) build();
  const imgs = $$("img", root).filter((el) => visible(el) && itemSource(el));
  state = {
    items: imgs.map((el) => ({
      src: itemSource(el),
      alt: el.alt || "",
      thumb: el.currentSrc || el.src,
    })),
    index: Math.max(0, imgs.indexOf(img)),
    opener: img.closest("a[href]") || img,
  };
  const multi = state.items.length > 1;
  dialog.classList.toggle("l5-lb--single", !multi);
  dialog.classList.toggle("l5-lb--still", reducedMotion());
  dialog.querySelector(".l5-lb__thumbs").innerHTML = multi
    ? state.items
        .map(
          (it, i) =>
            `<button type="button" class="l5-lb__thumb" data-i="${i}" aria-label="Image ${i + 1}${it.alt ? `: ${it.alt.replace(/"/g, "&quot;")}` : ""}"><img src="${it.thumb}" alt="" loading="lazy"></button>`,
        )
        .join("")
    : "";
  show(state.index);
  document.documentElement.classList.add("l5-lb-open");
  dialog.showModal();
  dialog.querySelector(".l5-lb__close").focus();
}

$$('[data-island="lightbox"]').forEach((root) => {
  // Mark the openers: plain images become keyboard-focusable buttons-in-effect (Enter / Space open them).
  $$("img", root).forEach((img) => {
    if (!itemSource(img) || img.closest("a[href]")) return;
    img.tabIndex = 0;
    img.classList.add("l5-lb-item");
  });
  root.addEventListener("click", (e) => {
    const img =
      e.target.closest("img") ||
      e.target.closest("a[href]")?.querySelector("img");
    if (
      !img ||
      !root.contains(img) ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      !itemSource(img)
    )
      return;
    e.preventDefault();
    open(root, img);
  });
  root.addEventListener("keydown", (e) => {
    if (
      (e.key === "Enter" || e.key === " ") &&
      e.target.classList?.contains("l5-lb-item")
    ) {
      e.preventDefault();
      open(root, e.target);
    }
  });
});
