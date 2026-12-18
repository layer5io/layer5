/* Form island (P4-02): the one module behind every form on the site (newsletter bands, community call, subscribe and
   unsubscribe, contact, eBook, open source program, Docker extension, event registration, writing program, the
   deploy-service-mesh questionnaire and the five-step /newcomers form).

   Markup comes from partials/form*.html with fields from data/forms/<form>.yaml; the attributes below drive this file:
     form[data-form]            one form; data-form-type is the meshery-cloud form type, data-form-endpoint its URL
                                (hugo.yaml params.forms), data-form-order the Formik key order, data-form-shape a
                                value shaper (lib/form-rules.js SHAPES), data-form-success what a success shows:
                                replace | thanks | button | steps, data-form-errors="status" puts field errors in the
                                status line (one-field forms), data-form-pending the "Sending…" text.
     [data-form-status]         the polite status line; [data-form-done] the thank-you block; [data-form-body] the part
                                a "replace" success swaps for the message.
     control[data-msg]          replaces the browser's validation text (Gatsby's setCustomValidity text).
     control[data-validate]     a custom rule from lib/form-rules.js RULES.
   The request and messages are lib/form-client.js (a port of Gatsby's MarketingForm client).

   main.js loads this file on the first focus inside, or submit of, a form[data-form-src] (the footer newsletter is on
   every page) and marks a form submitted before then with data-form-queued; pages with a bigger form declare the
   island normally. Either way the module runs once. */
import { $, $$, reducedMotion } from "./lib/dom.js";
import { collect, fieldError, SHAPES } from "./lib/form-rules.js";
import {
  toMarketingBody,
  submissionMessage,
  submitMarketing,
} from "./lib/form-client.js";

const controlsOf = (scope) =>
  $$("input, select, textarea", scope).filter(
    (el) => el.name && el.type !== "hidden" && !el.disabled,
  );
const groupOf = (el) =>
  el.type === "radio" || el.type === "checkbox"
    ? el.closest("fieldset, [role=\"group\"]")
    : null;
const valueOf = (el) =>
  el.type === "radio"
    ? $$(
        `input[type="radio"][name="${CSS.escape(el.name)}"]:checked`,
        el.form,
    )[0]?.value || ""
    : el.value;
let uid = 0;

function say(status, text, error = false) {
  if (!status) return;
  status.setAttribute("role", error ? "alert" : "status");
  status.textContent = text;
}

function scrollToEl(el) {
  const top = el.getBoundingClientRect().top + window.scrollY - 120;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: reducedMotion() ? "auto" : "smooth",
  });
}

/* Field errors: aria-invalid on the control, a message element it points to with aria-describedby (or the status line
   for one-field forms). */
function setError(form, el, message) {
  const inStatus = form.dataset.formErrors === "status";
  const group = groupOf(el);
  const anchor = group || el;
  const targets = group ? $$(`[name="${CSS.escape(el.name)}"]`, group) : [el];
  const key = `${el.name}`;
  let node = inStatus
    ? $("[data-form-status]", form)
    : form.querySelector(`[data-form-error="${CSS.escape(key)}"]`);
  if (!message) {
    targets.forEach((t) => t.removeAttribute("aria-invalid"));
    if (inStatus) {
      if (node?.dataset.fieldError) {
        node.textContent = "";
        delete node.dataset.fieldError;
      }
    } else node?.remove();
    return;
  }
  if (!node) {
    node = document.createElement("p");
    node.className = "form-error";
    node.dataset.formError = key;
    anchor.after(node);
  }
  if (!node.id) node.id = `form-error-${++uid}`;
  if (inStatus) {
    node.dataset.fieldError = "1";
    say(node, message, true);
  } else node.textContent = message;
  targets.forEach((t) => {
    t.setAttribute("aria-invalid", "true");
    const ids = new Set(
      (t.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean),
    );
    ids.add(node.id);
    t.setAttribute("aria-describedby", [...ids].join(" "));
  });
}

function errorOf(el) {
  return fieldError(
    {
      valid: el.validity.valid,
      valueMissing: el.validity.valueMissing,
      validationMessage: el.validationMessage,
      msg: el.dataset.msg,
      rule: el.dataset.validate,
    },
    valueOf(el),
  );
}

/* Validates the controls in scope; returns true when all pass, else marks them and focuses the first bad one. */
function validate(form, scope) {
  let first = null;
  const seen = new Set();
  for (const el of controlsOf(scope)) {
    if (el.closest("[hidden], .hp, [aria-hidden=\"true\"]"))
      continue; /* honeypot, collapsed steps */
    if (el.type === "radio" || (el.type === "checkbox" && groupOf(el))) {
      if (seen.has(el.name)) continue;
      seen.add(el.name);
    }
    const msg = errorOf(el);
    setError(form, el, msg);
    if (msg && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}

function liveRevalidate(form) {
  const recheck = (e) => {
    const el = e.target;
    if (
      !el.name ||
      !(
        el.getAttribute("aria-invalid") === "true" ||
        groupOf(el)?.querySelector("[aria-invalid]")
      )
    )
      return;
    setError(form, el, errorOf(el));
  };
  form.addEventListener("input", recheck);
  form.addEventListener("change", recheck);
}

async function post(form) {
  const d = form.dataset;
  const status = $("[data-form-status]", form);
  const submit = $$("[type=\"submit\"]", form).filter(
    (b) => !b.closest("[hidden]"),
  );
  const order = (d.formOrder || "").split(/\s+/).filter(Boolean);
  let values = collect(form.elements, order);
  if (SHAPES[d.formShape]) values = SHAPES[d.formShape](values);
  const body = toMarketingBody(values, d.formType);
  if (!d.formEndpoint) {
    say(status, "Demo mode: no endpoint configured, nothing was sent.");
    return null;
  }
  submit.forEach((b) => {
    b.disabled = true;
  });
  if (status) delete status.dataset.fieldError;
  say(status, d.formPending || "Sending…");
  try {
    const result = await submitMarketing(d.formEndpoint, body);
    say(status, "");
    return result;
  } catch (err) {
    say(
      status,
      err.message || "We could not submit this form. Please try again.",
      true,
    );
    return null;
  } finally {
    submit.forEach((b) => {
      b.disabled = false;
    });
  }
}

function showDone(done) {
  done.hidden = false;
  if (!done.hasAttribute("tabindex")) done.tabIndex = -1;
  done.focus({ preventScroll: true });
  scrollToEl(done);
}

function succeed(form, result) {
  const d = form.dataset;
  const text = d.formMessage || submissionMessage(d.formType, result);
  const message = () =>
    Object.assign(document.createElement("p"), {
      className: "form-success",
      textContent: text,
      tabIndex: -1,
    });
  if (d.formSuccess === "thanks") {
    const done = d.formDone
      ? document.getElementById(d.formDone)
      : form.nextElementSibling;
    form.hidden = true;
    if (done) showDone(done);
    return;
  }
  if (d.formSuccess === "button") {
    const button = $$("[type=\"submit\"]", form).find(
      (b) => !b.closest("[hidden]"),
    );
    const done = $("[data-form-done]", form);
    if (button) button.hidden = true;
    if (done) {
      done.hidden = false;
      done.setAttribute("role", "status");
      return;
    }
    const p = message();
    p.setAttribute("role", "status");
    (button || $("[data-form-status]", form)).before(p);
    p.focus();
    return;
  }
  /* replace: the form body (or the whole form) gives way to the message, like MarketingStatus on Gatsby. */
  const target = $("[data-form-body]", form) || form;
  const p = message();
  p.setAttribute("role", "status");
  target.hidden = true;
  target.after(p);
  p.focus();
}

/* The /newcomers form: steps are [data-form-step] blocks of one form; the last one before [data-form-final] posts. */
function steps(form) {
  const all = $$("[data-form-step]", form);
  const final = document.getElementById(form.dataset.formFinal);
  const timeline =
    $(`[data-form-timeline="${form.id}"]`) || $("[data-form-timeline]");
  const role = $("input[name=\"role\"]", form);
  let at = Math.max(
    0,
    all.findIndex((s) => !s.hidden),
  );
  const total = all.length + (final ? 1 : 0);
  const show = (i) => {
    at = i;
    all.forEach((s, n) => {
      s.hidden = n !== i;
    });
    const done = i >= all.length;
    form.hidden = done;
    if (final) final.hidden = !done;
    if (timeline) {
      timeline.setAttribute(
        "aria-label",
        `Form progress: step ${i + 1} of ${total}`,
      );
      $$("li", timeline).forEach((li, n) => {
        li.classList.toggle("is-active", n === i && !done);
        li.classList.toggle("is-complete", n < i || (done && n <= i));
        const sr = $(".sr-only", li);
        if (sr)
          sr.textContent = `Step ${n + 1}${n === i ? ", current" : n < i ? ", complete" : ""}`;
      });
    }
    window.scrollTo(0, 0);
    const title = $("[data-form-step-title]", done ? final : all[i]);
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  };
  $$("[data-form-prev]", form).forEach((b) =>
    b.addEventListener("click", () => show(Math.max(0, at - 1))),
  );
  $$("[data-form-choice]", form).forEach((b, _, list) =>
    b.addEventListener("click", () => {
      if (role) role.value = b.dataset.formChoice;
      list.forEach((x) => {
        x.setAttribute("aria-pressed", String(x === b));
        x.classList.toggle("active", x === b);
      });
    }),
  );
  return {
    current: () => all[at],
    last: () => at === all.length - 1,
    next: () => show(at + 1),
  };
}

function init(form) {
  if ("formReady" in form.dataset) return;
  form.dataset.formReady = "";
  form.noValidate = true;
  liveRevalidate(form);
  const flow = form.dataset.formSuccess === "steps" ? steps(form) : null;
  let busy = false;
  const handle = async () => {
    if (busy) return;
    const scope = flow ? flow.current() : form;
    if (!validate(form, scope)) return;
    if (flow && !flow.last()) {
      flow.next();
      return;
    }
    busy = true;
    const result = await post(form);
    busy = false;
    if (!result) return;
    if (flow) flow.next();
    else succeed(form, result);
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handle();
  });
  if ("formQueued" in form.dataset) {
    delete form.dataset.formQueued;
    handle();
  }
}

$$("form[data-form]").forEach(init);
