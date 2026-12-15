// /cloud-native-management/solutions/: match Gatsby's 0.3s FAQ expand/collapse transition.
(() => {
  const root = document.querySelector(".sol-qa");
  if (!root) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const closing = new WeakMap();

  const cancelClose = (item) => {
    const cleanup = closing.get(item);
    if (cleanup) cleanup();
  };

  const closeItem = (item) => {
    if (!item.open || item.classList.contains("is-closing")) return;
    const answer = item.querySelector(".sol-qa__a");
    item.classList.add("is-closing");

    const finish = () => {
      cancelClose(item);
      item.open = false;
      item.classList.remove("is-closing");
    };
    if (!answer || reducedMotion.matches) {
      finish();
      return;
    }

    const onEnd = (event) => {
      if (event.target === answer && event.propertyName === "max-height")
        finish();
    };
    const timer = window.setTimeout(finish, 400);
    const cleanup = () => {
      answer.removeEventListener("transitionend", onEnd);
      window.clearTimeout(timer);
      closing.delete(item);
    };
    closing.set(item, cleanup);
    answer.addEventListener("transitionend", onEnd);
  };

  const openItem = (item) => {
    cancelClose(item);
    root.querySelectorAll(".sol-qa__item[open]").forEach((other) => {
      if (other !== item) closeItem(other);
    });
    if (reducedMotion.matches) {
      item.classList.remove("is-closing");
      item.open = true;
      return;
    }
    item.classList.add("is-closing");
    item.open = true;
    void item.offsetHeight;
    item.classList.remove("is-closing");
  };

  root.addEventListener("click", (event) => {
    const summary = event.target.closest(".sol-qa__item > summary");
    if (!summary) return;
    event.preventDefault();
    const item = summary.parentElement;
    if (item.open && !item.classList.contains("is-closing")) closeItem(item);
    else openItem(item);
  });
})();
