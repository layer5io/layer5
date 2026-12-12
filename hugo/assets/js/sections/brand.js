// /company/brand/ side navigation scroll-spy (Gatsby: src/sections/Company/Brand/index.js handleScroll).
// The link whose section spans scrollY + header height gets .selected; Layer5 is selected in the HTML until
// the first scroll, as on the live page.
(() => {
  const nav = document.querySelector(".brand-page .brand-nav");
  const header = document.querySelector(".brand-page .brandHeader");
  if (!nav || !header) return;
  const links = [...nav.querySelectorAll("a[href^='#']")];
  const items = links
    .map((a) => ({ a, el: document.getElementById(a.hash.slice(1)) }))
    .filter((i) => i.el);
  let ticking = false;
  const update = () => {
    ticking = false;
    const pos = window.scrollY + header.getBoundingClientRect().height;
    const hit = items.find(
      ({ el }) =>
        pos > el.offsetTop &&
        pos < el.offsetTop + el.getBoundingClientRect().height,
    );
    items.forEach(({ a }) => {
      const on = hit && hit.a === a;
      a.classList.toggle("selected", !!on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
})();
