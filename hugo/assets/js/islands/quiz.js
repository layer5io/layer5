/* Learning-path quiz (Gatsby components/Learn-Components/QuizModal/quiz-component.js): instructions → one question at a
   time with a 3-minute timer, attempted / not-attempted counters and Previous / Next (Finish on the last question) →
   result box (score %, correct, incorrect, total) with a link back to the learning paths. Questions come from the
   chapter's front matter `quiz:` (layouts/partials/sections/learn/learn-layer5/chapters.html renders them as JSON).
   Gatsby's demo login form in front of the quiz is not ported: it authenticated nothing. */
import { $$, base } from "./lib/dom.js";
import { quizResult } from "./lib/media.js";
import { startCountdown } from "./countdown.js";

const TIME_LIMIT = 180000;
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c],
  );
const ARROW_L =
  "<svg viewBox=\"0 0 16 16\" class=\"l5-quiz__icon\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z\"/></svg>";
const ARROW_R =
  "<svg viewBox=\"0 0 16 16\" class=\"l5-quiz__icon\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z\"/></svg>";

function mount(root) {
  let data;
  try {
    data = JSON.parse(
      root.querySelector("script[type=\"application/json\"]").textContent,
    );
  } catch {
    return;
  }
  const questions = (data.questions || []).filter(
    (q) => q && q.prompt && Array.isArray(q.answers) && q.answers.length,
  );
  if (!questions.length) return;
  const title = data.title || "Quiz";
  const stage = root.querySelector(".l5-quiz__stage");
  let answers = {};
  let current = 0;
  let stop = () => {};

  const focusFirst = (sel) => {
    const el = stage.querySelector(sel);
    if (el) el.focus({ preventScroll: false });
  };

  function instructions() {
    stage.innerHTML = `<section class="l5-quiz__ins"><div class="l5-quiz__ins-main">
      <ul class="l5-quiz__ins-list">
        <li>The Time Limit for the quiz is 3 minutes.</li>
        <li>If you want to choose an answer, simply click on the option of your choice.</li>
        <li>The total score for the quiz is based on your responses to all questions.</li>
        <li>In case you are not satisfied with the results, you can retake the quiz until you get the best results.</li>
      </ul>
      <button type="button" class="l5-quiz__ins-btn" data-start>Start</button></div></section>`;
    focusFirst("[data-start]");
  }

  function start() {
    answers = {};
    current = 0;
    stage.innerHTML = `<div class="l5-quiz__box">
      <div class="l5-quiz__head"><h2 class="l5-quiz__title">${esc(title)}</h2>
        <p class="l5-quiz__timer" role="timer" aria-label="Time left">3:00</p></div>
      <div class="l5-quiz__main"></div></div>`;
    stop();
    stop = startCountdown(
      stage.querySelector(".l5-quiz__timer"),
      Date.now() + TIME_LIMIT,
      result,
      "ms",
    );
    question();
  }

  function question() {
    const q = questions[current];
    const attempted = Object.keys(answers).length;
    const last = current === questions.length - 1;
    stage.querySelector(".l5-quiz__main").innerHTML = `
        <h3 class="l5-quiz__prompt" tabindex="-1">${current + 1}. ${esc(q.prompt)}</h3>
        <ul class="l5-quiz__answers" role="list">${q.answers.map((a, i) => `<li><button type="button" class="l5-quiz__answer${answers[current] === i ? " is-selected" : ""}" aria-pressed="${answers[current] === i}" data-answer="${i}">${esc(a)}</button></li>`).join("")}</ul>
        <div class="l5-quiz__progress">
          <div><h4>Attempted</h4><p class="l5-quiz__score">${attempted}</p></div>
          <div><h4>Not Attempted</h4><p class="l5-quiz__score">${questions.length - attempted}</p></div>
        </div>
        <div class="l5-quiz__control">
          <button type="button" class="l5-quiz__score l5-quiz__nav" data-prev${current === 0 ? " disabled" : ""}>${ARROW_L}<span>Previous</span></button>
          <button type="button" class="l5-quiz__score l5-quiz__nav" data-next><span>${last ? "Finish" : "Next"}</span>${ARROW_R}</button>
        </div>`;
  }

  function result() {
    stop();
    const r = quizResult(questions, answers);
    stage.innerHTML = `<div class="l5-quiz__result"><div class="l5-quiz__result-main" role="status">
      <h2 tabindex="-1">Quiz Finished!</h2>
      <p>Your Score : <span>${r.score.toFixed(2)}%</span></p>
      <p>Correct Answers : <span>${r.correct}</span></p>
      <p>Incorrect Answers : <span>${r.incorrect}</span></p>
      <p>Total Question : <span>${r.total}</span></p>
      <a class="btn btn-secondary l5-quiz__back" href="${base}learn/learning-paths/">Go to Learning Paths</a></div></div>`;
    focusFirst("h2");
  }

  stage.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    if (t.hasAttribute("data-start")) {
      start();
      focusFirst(".l5-quiz__prompt");
    } else if (t.hasAttribute("data-answer")) {
      answers[current] = +t.dataset.answer;
      const focused = +t.dataset.answer;
      question();
      stage.querySelector(`[data-answer="${focused}"]`).focus();
    } else if (t.hasAttribute("data-prev")) {
      current -= 1;
      question();
      focusFirst(".l5-quiz__prompt");
    } else if (t.hasAttribute("data-next")) {
      if (current === questions.length - 1) result();
      else {
        current += 1;
        question();
        focusFirst(".l5-quiz__prompt");
      }
    }
  });

  const open = root.querySelector("[data-quiz-open]");
  open.hidden = false;
  open.addEventListener("click", () => {
    open.hidden = true;
    stage.hidden = false;
    instructions();
  });
}

$$("[data-island=\"quiz\"]").forEach(mount);
