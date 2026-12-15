/* Signed-in island (P2-03), Gatsby Navigation/index.js parity: when the cloud session cookie exists, fetch the
   profile and swap the signed-out header buttons ([data-signed-out], data/nav.yaml `cta`) for the avatar menu
   (partials/header.html, data/nav.yaml `account`). Any failure (no cookie, 401, CORS) stays signed out. */
(() => {
  const root = document.querySelector("[data-account]");
  if (!root) return;
  const { api, tokenCookie: name, logout } = root.dataset;
  const token = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  if (!token) return;
  const btn = root.querySelector("[data-account-toggle]"),
    menu = root.querySelector(".account__menu");
  const toggle = (on) => {
    menu.hidden = !on;
    btn.setAttribute("aria-expanded", String(on));
  };
  fetch(api, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((u) => {
      if (u.avatarUrl) {
        const img = Object.assign(document.createElement("img"), {
          src: u.avatarUrl,
          alt: "",
          width: 40,
          height: 40,
        });
        btn.replaceChildren(img);
      }
      root.querySelectorAll("[data-href-template]").forEach((a) => {
        a.href = a.dataset.hrefTemplate.replace(
          "{id}",
          encodeURIComponent(u.id ?? ""),
        );
      });
      document.querySelectorAll("[data-signed-out]").forEach((el) => {
        el.hidden = true;
      });
      root.hidden = false;
      btn.addEventListener("click", () => toggle(menu.hidden));
      root.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          toggle(false);
          btn.focus();
        }
      });
      document.addEventListener("mousedown", (e) => {
        if (!root.contains(e.target)) toggle(false);
      });
      root
        .querySelector("[data-account-logout]")
        .addEventListener("click", () => {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
          window.open(logout, "_blank");
          window.location.reload();
        });
    })
    .catch(() => {});
})();
