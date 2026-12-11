// Observe only devices that need scroll activation. Called after card refs mount.
const observeFeatureCards = (
  cards,
  onChange,
  browser = typeof window === "undefined" ? undefined : window,
) => {
  if (
    !browser ||
    typeof browser.matchMedia !== "function" ||
    typeof browser.IntersectionObserver !== "function"
  )
    return () => {};

  const media = browser.matchMedia(
    "(max-width: 992px), (hover: none), (any-pointer: coarse)",
  );
  let observer;
  let visible = new Set();
  let disposed = false;

  const update = () => {
    if (observer) observer.disconnect();
    observer = undefined;
    visible = new Set();
    onChange(visible);
    if (!media.matches) return;

    const current = new browser.IntersectionObserver(
      (entries) => {
        // Ignore callbacks queued before a device change or unmount.
        if (disposed || observer !== current) return;
        const next = new Set(visible);
        entries.forEach((entry) => {
          const id = entry.target.getAttribute("data-feature-id");
          if (!id) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25)
            next.add(id);
          else next.delete(id);
        });
        if (
          next.size !== visible.size ||
          [...next].some((id) => !visible.has(id))
        ) {
          visible = next;
          onChange(visible);
        }
      },
      { threshold: 0.25 },
    );
    observer = current;
    cards.forEach((card) => {
      if (card) current.observe(card);
    });
  };

  update();
  if (media.addEventListener) media.addEventListener("change", update);
  else if (media.addListener) media.addListener(update);

  return () => {
    disposed = true;
    if (observer) observer.disconnect();
    if (media.removeEventListener) media.removeEventListener("change", update);
    else if (media.removeListener) media.removeListener(update);
  };
};

module.exports = { observeFeatureCards };
