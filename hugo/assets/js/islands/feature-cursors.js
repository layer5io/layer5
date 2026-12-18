/* Home "Deploy faster together" collaborator cursors (Gatsby components/Features): two cursors start at random spots
   in the illustration and wander to new random spots (3s ease), the second 3s after the first, every 6s. Hovering the
   feature waves the first cursor's hand for 1s. Reduced motion: the cursors stay at their first spots, no wave. */
import { $, $$, reducedMotion, whenVisible } from "./lib/dom.js";

const spot = (box, el) => {
  const r = box.getBoundingClientRect();
  const maxX = Math.max(0, r.width - el.clientWidth - 50);
  const maxY = Math.max(0, r.height - el.clientHeight - 50);
  return `translate(${Math.floor(Math.random() * maxX)}px, ${Math.floor(Math.random() * (maxY + 1))}px)`;
};

whenVisible("[data-island=\"feature-cursors\"]", (box) => {
  const people = $$(".feature__person", box);
  if (!people.length) return;
  people.forEach((el) => {
    el.style.transform = spot(box, el);
  });
  if (reducedMotion()) return;
  const move = (el) => {
    el.style.transition = "transform 3s ease";
    el.style.transform = spot(box, el);
    setTimeout(() => {
      el.style.transition = "";
    }, 3000);
  };
  const round = () => {
    if (document.hidden) return;
    move(people[0]);
    if (people[1]) setTimeout(() => move(people[1]), 3000);
  };
  round();
  setInterval(round, 6000);

  const wave = box.dataset.wave;
  const feature = box.closest(".feature");
  if (!wave || !feature) return;
  let timer;
  feature.addEventListener("mouseenter", () => {
    if ($(".feature__wave", people[0])) return;
    const img = document.createElement("img");
    img.src = wave;
    img.alt = "";
    img.className = "feature__wave";
    people[0].prepend(img);
    clearTimeout(timer);
    timer = setTimeout(() => img.remove(), 1000);
  });
  feature.addEventListener("mouseleave", () => {
    clearTimeout(timer);
    $(".feature__wave", people[0])?.remove();
  });
});
