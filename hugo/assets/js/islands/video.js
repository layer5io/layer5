/* Video facade (Gatsby react-player light mode): the server renders <a data-island="video" data-video-id="…"> with a
   local thumbnail and a play button that links to YouTube. A plain click swaps it for the youtube-nocookie player
   (autoplay); modified clicks still open YouTube. Markdown pages use {{< video >}} instead, which needs no JS. */
import { $$ } from "./lib/dom.js";
import { embedUrl } from "./lib/media.js";

function play(link) {
  const frame = document.createElement("iframe");
  frame.className = "l5-video__frame";
  frame.src = embedUrl(link.dataset.videoId, link.dataset.videoStart);
  frame.title = (
    link.getAttribute("aria-label") || "YouTube video player"
  ).replace(/^Play video:\s*/, "");
  frame.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  const box = document.createElement("div");
  box.className = `${link.className} l5-video--playing`;
  box.append(frame);
  link.replaceWith(box);
  frame.focus();
}

$$("a[data-island=\"video\"][data-video-id]").forEach((link) => {
  link.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    play(link);
  });
  // Warm up the player's origin on intent, like lite-youtube.
  link.addEventListener(
    "pointerenter",
    () => {
      if (document.querySelector("link[data-l5-video-preconnect]")) return;
      const l = document.createElement("link");
      l.rel = "preconnect";
      l.href = "https://www.youtube-nocookie.com";
      l.dataset.l5VideoPreconnect = "";
      document.head.append(l);
    },
    { once: true },
  );
});
