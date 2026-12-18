/* Form values and validation rules, ported from the Gatsby master forms (9073392136). Pure functions over plain
   control-like objects ({ name, type, value, checked, disabled, hasAttribute }), so scripts/test/forms.test.mjs runs
   them in Node with the same inputs the DOM gives. */

/* Values of a form's controls in document order, shaped like the Formik `values` object Gatsby posted:
   a checkbox without a value attribute is a boolean, checkboxes that share a name with values are an array of the
   checked ones, a radio group is its checked value or "", everything else is its string value. `order` (the Formik
   initialValues key order, from data/forms/<form>.yaml) moves those keys first, so the JSON key order matches too. */
export function collect(controls, order = []) {
  const values = {};
  for (const el of controls) {
    const { name, type } = el;
    if (
      !name ||
      el.disabled ||
      ["submit", "button", "reset", "file", "image"].includes(type)
    )
      continue;
    if (type === "checkbox" && !el.hasAttribute("value"))
      values[name] = !!el.checked;
    else if (type === "checkbox") {
      if (!Array.isArray(values[name])) values[name] = [];
      if (el.checked) values[name].push(el.value);
    } else if (type === "radio") {
      if (!(name in values)) values[name] = "";
      if (el.checked) values[name] = el.value;
    } else values[name] = el.value;
  }
  const out = {};
  order.forEach((k) => {
    if (k in values) out[k] = values[k];
  });
  return Object.assign(out, values);
}

/* {{< handbook-content-form >}} (src/collections/handbook/writing-program/content-form.js): the fields are folded into
   the contact form's shape before posting. */
export function contentBody(v) {
  const nameParts = String(v.name || "")
    .trim()
    .split(/\s+/);
  const firstName = nameParts.shift();
  const lastName = nameParts.join(" ") || firstName;
  const message = [
    `Content type: ${v.content}`,
    v.title ? `Title: ${v.title}` : "",
    v.details ? `Details: ${v.details}` : "",
    v.comment ? `Comments: ${v.comment}` : "",
    `Slack member: ${v.slack}`,
    v.slackName ? `Slack username: ${v.slackName}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return {
    email: v.email,
    firstName,
    lastName,
    subject: v.title || `Writing program: ${v.content}`,
    message,
    scope: "Community",
    company_website: v.company_website,
  };
}

/* Per-form value shaping before the marketing body is built (keyed by data-form-shape). */
export const SHAPES = { content: contentBody };

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ANON = /.*(?=.*@(?:duck\.com|protonmail\.com|anonaddy\.me|tuta\.io)).*/;
const IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "svg", "gif"];

const VALID_GOOGLE_DRIVE_PATH = /^\/file\/d\/[^/]+\/(?:view|uc)$/;

/* Custom rules (data-validate on a control), with Gatsby's messages. Each returns an error message or "". They run
   after the HTML5 checks (required, pattern, type, maxlength) pass for that control. */
export const RULES = {
  /* CommonForm isValidEmail */
  "email-lead": (v) =>
    !EMAIL.test(v)
      ? "Please enter a valid email address"
      : ANON.test(v)
        ? "Use of this email address is not allowed. Please enter a non-anonymous email address / domain."
        : "",
  /* CommonForm isValidRole */
  role: (v) => (v ? "" : "Please select role as applicable"),
  /* Web-based-from validateEmail */
  "email-newcomer": (v) =>
    !v
      ? "Required"
      : !EMAIL.test(v)
        ? "Please enter a valid email address"
        : "",
  /* Web-based-from validatePictureUrl */
  picture: (v) => {
    const trimmed = typeof v === "string" ? v.trim() : "";
    if (!trimmed) return "";
    if (/^data:/i.test(trimmed))
      return "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.";
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return "Please enter a URL to an image file.";
    }
    if (parsed.protocol === "data:")
      return "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.";
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:")
      return "Please enter a URL starting with http:// or https:// to an image file.";
    if (parsed.hostname.toLowerCase() === "drive.google.com") {
      return VALID_GOOGLE_DRIVE_PATH.test(parsed.pathname)
        ? ""
        : "Please provide a direct Google Drive file link. Right-click the file in Google Drive and select 'Get link' to get a shareable link that includes '/file/d/' in the URL.";
    }
    const rawSegment = parsed.pathname.split("/").pop() || "";
    let lastSegment;
    try {
      lastSegment = decodeURIComponent(rawSegment);
    } catch {
      return "Please enter a URL to an image file.";
    }
    const dotIndex = lastSegment.lastIndexOf(".");
    const ext =
      dotIndex > 0 ? lastSegment.slice(dotIndex + 1).toLowerCase() : "";
    return IMAGE_EXT.includes(ext)
      ? ""
      : "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).";
  },
  /* content-form.js validateSlack / validateContent */
  slack: (v) => (v ? "" : "Please fill in this field"),
  content: (v) => (v ? "" : "Please provide your choice of content."),
  /* DeployServiceMesh expand() */
  filled: (v) =>
    String(v).trim() ? "" : "Kindly fill all the required details",
};

/* The error for one control: its HTML5 validity first (data-msg replaces the browser text when required input is
   missing, matching Gatsby's handleRequiredEmailInvalid), then its custom rule. `value` is the control's value, or a
   radio group's checked value. */
export function fieldError(
  { valid, valueMissing, validationMessage, msg, rule },
  value,
) {
  if (!valid) {
    const missing = valueMissing ?? (value == null || String(value) === "");
    const fallback = missing
      ? "Please fill in this field."
      : "Please enter a valid value.";
    return (missing && msg) || validationMessage || fallback;
  }
  const check = rule && RULES[rule];
  return check ? check(value == null ? "" : String(value).trim()) : "";
}
