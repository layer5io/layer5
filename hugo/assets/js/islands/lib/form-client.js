/* Client for the meshery-cloud public marketing form API: a port of Gatsby master (9073392136)
   src/components/MarketingForm/client.js, so every form posts the same JSON body as live. What changed: the endpoint
   is not built here (the form partial renders it from hugo.yaml params.forms into data-form-endpoint), and only the
   canonical form types the Hugo forms use are listed. Pure functions; scripts/test/forms.test.mjs runs them in Node. */

/* Per form type: interests the API adds (FORM_CATALOG[type].interests) and answers kept as "key: value" lines in
   `message` (PRESERVED_ANSWERS). Every other type sends only the canonical fields. */
const INTERESTS_BY_TYPE = { "footer-subscribe": ["community-newsletter"] };
const PRESERVED_ANSWERS = {
  newcomers: [
    "projects",
    "tutorials",
    "meshMate",
    "interests",
    "profiency",
    "interestToShareContribution",
    "areaOfFocus",
    "expect",
    "highlighted",
    "paid",
    "affiliated",
    "help",
  ],
  "open-source-pricing": ["users", "sponsors", "commercialization", "license"],
};
const AUDIENCES = ["layer5", "meshery-community", "smp"];
const SCOPES = [
  "Meshery",
  "SMP",
  "SMI",
  "GetNighthawk",
  "Landscape",
  "Community",
];
const INTERESTS = [
  "learn-service-mesh",
  "community-newsletter",
  "careers",
  "meshery",
  "smp",
  "service-mesh-patterns",
  "getnighthawk",
  "smi",
  "press-analysts",
  "press-journalists",
];
const CANONICAL = {
  email: "email",
  EMAIL: "email",
  firstName: "firstName",
  firstname: "firstName",
  FNAME: "firstName",
  lastName: "lastName",
  lastname: "lastName",
  LNAME: "lastName",
  phone: "phone",
  PHONE: "phone",
  subject: "subject",
  message: "message",
  occupation: "occupation",
  organization: "organization",
  role: "role",
  github: "github",
  twitter: "twitter",
  linkedin: "linkedin",
  tshirtSize: "tshirtSize",
  picture: "picture",
  projectname: "projectname",
  repository: "repository",
  website: "website",
  goal: "goal",
  company_website: "company_website",
};
const CHECKED = ["true", "on", "1", "yes"];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clean = (list) =>
  list.map((item) => (item == null ? "" : String(item).trim())).filter(Boolean);

function addInterests(body, slugs) {
  const next = slugs.filter((slug) => INTERESTS.includes(slug));
  if (next.length) body.interests = (body.interests || []).concat(next);
}

function noteAnswer(notes, key, value) {
  if (Array.isArray(value)) {
    const parts = clean(value);
    if (parts.length) notes.push(`${key}: ${parts.join(", ")}`);
  } else if (typeof value === "boolean") {
    notes.push(`${key}: ${value ? "yes" : "no"}`);
  } else if (value != null) {
    const text = String(value).trim();
    if (text) notes.push(`${key}: ${text}`);
  }
}

function assignValue(body, notes, formType, key, value) {
  const preserved = PRESERVED_ANSWERS[formType];
  if (
    key &&
    preserved &&
    preserved.includes(key) &&
    (Array.isArray(value) || typeof value !== "object")
  ) {
    noteAnswer(notes, key, value);
    return;
  }
  if (value == null || key === "form") return;
  if (Array.isArray(value)) {
    if (key === "interests") addInterests(body, clean(value));
    return;
  }
  if (typeof value === "object") {
    Object.keys(value).forEach((child) =>
      assignValue(body, notes, formType, child, value[child]),
    );
    return;
  }
  if (key === "subscribed" || key === "newsletter") {
    body.subscribed =
      typeof value === "boolean"
        ? value
        : CHECKED.includes(String(value).trim().toLowerCase());
    return;
  }
  if (typeof value !== "string") return;
  const text = value.trim();
  if (!text) return;
  if (key === "interests") addInterests(body, [text]);
  else if (key === "org" || key === "organization") {
    if (!body.organization) body.organization = text;
  } else if (key === "scope") {
    if (SCOPES.includes(text)) body.scope = text;
  } else if (key === "audience") {
    if (AUDIENCES.includes(text)) body.audience = text;
  } else {
    const canonical = CANONICAL[key];
    if (canonical === "company_website") body.company_website = text;
    else if (canonical && !body[canonical]) body[canonical] = text;
  }
}

/* The JSON body for a form type, from the form's values (Formik-style: strings, booleans, arrays, nested objects). */
export function toMarketingBody(fields, formType) {
  const body = {};
  const notes = [];
  assignValue(body, notes, formType, null, fields || {});
  if (notes.length) {
    const extra = notes.join("\n");
    body.message = body.message ? `${body.message}\n${extra}` : extra;
  }
  if (!own(body, "company_website")) body.company_website = "";
  addInterests(body, INTERESTS_BY_TYPE[formType] || []);
  if (body.interests) body.interests = [...new Set(body.interests)];
  return body;
}

/* Success text (submissionMessage). */
export function submissionMessage(formType, result) {
  const status = result && result.status;
  if (status === "unsubscribed") return "You have been unsubscribed.";
  if (status === "suppressed") return "This address is not subscribed.";
  if (formType === "community-call") return "Thanks. You are registered.";
  if (formType === "footer-subscribe") return "Thanks for subscribing.";
  return "Thanks. We received your submission.";
}

async function meshkitMessage(response) {
  let data;
  try {
    data = await response.json();
  } catch (_) {
    return "";
  }
  const detail =
    data &&
    (data.long_description ||
      data.longDescription ||
      data.short_description ||
      data.shortDescription);
  if (typeof detail !== "string") return "";
  const cleaned = detail.replace(/[\r\n]+/g, " ").trim();
  return !cleaned || cleaned.length > 300 || /[<>]/.test(cleaned)
    ? ""
    : cleaned;
}

/* Error text for a non-2xx response (errorMessageFrom). */
export async function errorMessageFrom(response) {
  if (response.status === 429) {
    const seconds = Number.parseInt(
      response.headers && response.headers.get
        ? response.headers.get("Retry-After")
        : "",
      10,
    );
    return Number.isFinite(seconds) && seconds > 0
      ? `Too many submissions. Please wait ${seconds} seconds and try again.`
      : "Too many submissions. Please wait and try again.";
  }
  if (response.status === 400 || response.status === 500) {
    const detail = await meshkitMessage(response);
    if (detail) return detail;
  }
  return response.status === 400
    ? "Please check the form and try again."
    : "We could not submit this form. Please try again.";
}

export const NETWORK_ERROR = "We could not reach the server. Please try again.";

/* POSTs body to url exactly like submitMarketingForm. Resolves to the JSON result; rejects with an Error whose
   message is the text to show. */
export async function submitMarketing(url, body, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "omit",
      body: JSON.stringify(body),
    });
  } catch (_) {
    throw new Error(NETWORK_ERROR);
  }
  if (!response.ok) throw new Error(await errorMessageFrom(response));
  try {
    return await response.json();
  } catch (_) {
    return { status: "accepted", notified: false };
  }
}
