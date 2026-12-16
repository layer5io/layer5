// P4-02 forms: the form island's payload shaping, validation rules and endpoint resolution, checked against the
// requests Gatsby master (9073392136) sends. The expected URLs and bodies below were produced by running Gatsby's
// src/components/MarketingForm/client.js (buildMarketingRequest) on the values each Gatsby form submits; the same
// sample values go through the Hugo side as the controls data/forms/<form>.yaml renders, in document order.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
/* The island libs are browser ESM under assets/ (no package "type"); load them as data: modules. */
const load = (p) => import(`data:text/javascript,${encodeURIComponent(read(p))}`);
const { collect, contentBody, SHAPES, RULES, fieldError } = await load("assets/js/islands/lib/form-rules.js");
const { toMarketingBody, submissionMessage, errorMessageFrom, submitMarketing, NETWORK_ERROR } = await load("assets/js/islands/lib/form-client.js");

/* data/forms/*.yaml and hugo.yaml, read without a YAML library (tests run before npm ci): the top-level `type:`,
   `order: [..]` and `shape:` lines, and the field names in document order. */
const formNames = fs.readdirSync(path.join(root, "data/forms")).filter((f) => f.endsWith(".yaml")).map((f) => f.replace(/\.yaml$/, ""));
const forms = Object.fromEntries(formNames.map((n) => {
  const src = read(`data/forms/${n}.yaml`);
  const top = (k) => new RegExp(`^${k}: *(.+)$`, "m").exec(src)?.[1].trim();
  const order = /^order: *\[([^\]]*)\]/m.exec(src)?.[1].split(",").map((x) => x.trim()).filter(Boolean) || [];
  const names = [...src.matchAll(/(?:^|[{,]\s*|^\s*-\s+|^\s+)name: *([\w]+)/gm)].map((m) => m[1]);
  return [n, { src, type: top("type"), shape: top("shape"), extends: top("extends"), order, names }];
}));
const hugoYaml = read("hugo.yaml");
const formsBlock = /^ {2}forms:\n((?: {4}.*\n|\s*\n)+)/m.exec(hugoYaml)[1];
const params = {
  base: /^ {4}base: *"([^"]*)"/m.exec(formsBlock)?.[1],
  preferences: /^ {4}preferences: *(\S+)/m.exec(formsBlock)?.[1],
  paths: Object.fromEntries([...formsBlock.matchAll(/^ {6}([\w-]+): *(\S+)/gm)].map((m) => [m[1], m[2]])),
};

/* Gatsby buildMarketingRequest(type, values) for each form, from master's client.js. */
const GATSBY = {
  "newsletter": { url: "/api/marketing/subscribe", body: "{\"email\":\"ada@example.com\",\"company_website\":\"\",\"interests\":[\"community-newsletter\"]}" },
  "subscribe": { url: "/api/marketing/subscribe", body: "{\"email\":\"ada@example.com\",\"company_website\":\"\",\"interests\":[\"community-newsletter\"]}" },
  "community-call": { url: "/api/marketing/forms/community-call", body: "{\"email\":\"ada@example.com\",\"company_website\":\"\"}" },
  "subscribe-card": { url: "/api/marketing/subscribe", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"company_website\":\"\",\"interests\":[\"community-newsletter\"]}" },
  "unsubscribe": { url: "/api/marketing/forms/unsubscribe", body: "{\"email\":\"ada@example.com\",\"company_website\":\"\"}" },
  "contact": { url: "/api/marketing/forms/contact", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Engineer\",\"organization\":\"Analytical Engines\",\"role\":\"Architect\",\"scope\":\"Community\",\"subject\":\"Hello\",\"message\":\"Line one\\nLine two\",\"company_website\":\"\"}" },
  "epsma-book": { url: "/api/marketing/forms/epsma-book", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Engineer\",\"role\":\"Student\",\"company_website\":\"\"}" },
  "docker-extension": { url: "/api/marketing/forms/docker-extension", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Engineer\",\"organization\":\"Analytical Engines\",\"role\":\"DevOps Engineer\",\"company_website\":\"\"}" },
  "open-source-pricing": { url: "/api/marketing/forms/open-source-pricing", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Maintainer\",\"organization\":\"OSS Org\",\"role\":\"Developer\",\"projectname\":\"Engine\",\"repository\":\"https://github.com/example/engine\",\"website\":\"https://engine.example.com\",\"goal\":\"Compute\",\"message\":\"users: Mathematicians\\nsponsors: None\\ncommercialization: No\\nlicense: Apache 2.0\",\"company_website\":\"\"}" },
  "event": { url: "/api/marketing/forms/community-call", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Engineer\",\"organization\":\"Analytical Engines\",\"company_website\":\"\"}" },
  "content": { url: "/api/marketing/forms/contact", body: "{\"email\":\"ada@example.com\",\"firstName\":\"Ada\",\"lastName\":\"King Lovelace\",\"subject\":\"Engines\",\"message\":\"Content type: blog\\nTitle: Engines\\nDetails: About engines\\nComments: Thanks\\nSlack member: yes\\nSlack username: ada\",\"scope\":\"Community\",\"company_website\":\"\"}" },
  "questionnaire": { url: "/api/marketing/forms/questionnaire", body: "{\"email\":\"ada@example.com\",\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"organization\":\"Analytical Engines\",\"scope\":\"Meshery\",\"message\":\"Interservice communication: 64\\nObservability: 50\\nAPI perspective: 50\\nSecurity model: 50\\nNumber of services: 50\\nService reliability: 50\\nOrganization size: 50\\nApplication stack diversity: 50\",\"company_website\":\"\"}" },
  "newcomers": { url: "/api/marketing/forms/newcomers", body: "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\",\"occupation\":\"Engineer\",\"github\":\"https://github.com/ada\",\"tshirtSize\":\"M\",\"role\":\"Developer\",\"message\":\"projects: Meshery, Kanvas\\nmeshMate: Maybe later.\\ninterests: Cloud native\\ninterestToShareContribution: Eventually\\nareaOfFocus: DevOps\\nexpect: yes\\nhighlighted: no\\npaid: yes\\naffiliated: no\\nhelp: Nothing\",\"company_website\":\"\"}" },
};
const ADA = { email: "ada@example.com", EMAIL: "ada@example.com", firstname: "Ada", lastname: "Lovelace", FNAME: "Ada", LNAME: "Lovelace", occupation: "Engineer" };
/* What a visitor types or picks in each form (the same values the Gatsby fixtures were built from). */
const SAMPLES = {
  "newsletter": ADA, "subscribe": ADA, "community-call": ADA, "subscribe-card": ADA, "unsubscribe": ADA,
  "contact": { ...ADA, org: "Analytical Engines", role: "Architect", subject: "Hello", message: "Line one\nLine two" },
  "epsma-book": { ...ADA, org: "", role: "Student" },
  "docker-extension": { ...ADA, org: "Analytical Engines", role: "DevOps Engineer" },
  "open-source-pricing": { ...ADA, occupation: "Maintainer", org: "OSS Org", role: "Developer", projectname: "Engine", repository: "https://github.com/example/engine", website: "https://engine.example.com", goal: "Compute", users: "Mathematicians", sponsors: "None", commercialization: "No", license: "Apache 2.0" },
  "event": { ...ADA, org: "Analytical Engines" },
  "content": { email: "ada@example.com", name: "Ada King Lovelace", slack: "yes", slackName: "ada", content: "blog", title: "Engines", details: "About engines", comment: "Thanks" },
  "questionnaire": { email: "ada@example.com", firstName: "Ada", lastName: "Lovelace", organization: "Analytical Engines" },
  "newcomers": { ...ADA, github: "https://github.com/ada", tshirtSize: "M", role: "Developer", projects: ["Meshery", "Kanvas"], meshMate: ["Maybe later."], interests: "Cloud native", interestToShareContribution: "Eventually", areaOfFocus: ["DevOps"], expect: true, paid: true, help: "Nothing" },
};
/* The named controls each form renders, in document order (partials/form-field.html and the hand-laid partials):
   a name is a text-like control; [name, 'radio' | 'checkboxes', options]; [name, 'bool'] a checkbox without a value;
   [name, 'hidden', value]. HP is the honeypot (company_website). */
const HP = "company_website";
const COMMON = ["firstname", "lastname", "email", "occupation", "org", "role"];
const DSM = ["Interservice communication: 64", "Observability: 50", "API perspective: 50", "Security model: 50", "Number of services: 50",
  "Service reliability: 50", "Organization size: 50", "Application stack diversity: 50"].join("\n");
const DOM = {
  "newsletter": ["EMAIL", HP],
  "subscribe": ["EMAIL", HP],
  "community-call": ["EMAIL", HP],
  "subscribe-card": ["FNAME", "LNAME", "EMAIL", HP],
  "unsubscribe": ["EMAIL", HP],
  "contact": [...COMMON, ["scope", "hidden", "Community"], "subject", "message", HP],
  "epsma-book": [...COMMON, HP],
  "docker-extension": [...COMMON, HP],
  "open-source-pricing": [...COMMON, "projectname", "repository", "website", "goal", "users", "sponsors", "commercialization", "license", HP],
  "event": ["firstname", "lastname", "email", "occupation", "org", HP],
  "content": ["email", "name", ["slack", "radio", ["yes", "no"]], "slackName", ["content", "radio", ["blog", "article", "tutorial", "workshop", "event", "other"]], "title", "details", "comment", HP],
  "questionnaire": ["firstName", "lastName", "organization", "email", HP, ["scope", "hidden", "Meshery"], ["message", "hidden", DSM]],
  "newcomers": ["firstname", "lastname", "email", "occupation", "org", "github", "twitter", "linkedin", ["tshirtSize", "radio", ["XS", "S", "M", "L", "XL", "XXL"]], "picture", HP,
    ["role", "hidden", "Developer"],
    ["projects", "checkboxes", ["Meshery", "Cloud Native Performance (CMP)", "NightHawk", "Kanvas", "I'm not sure,yet. I'm still exploring", "All of them!"]],
    ["tutorials", "checkboxes", ["A Git and Github primer", "None of the above"]],
    ["meshMate", "checkboxes", ["Yes, and I would like to explore engaging with a Layer5 MeshMate.", "Maybe later.", "No, thank you."]],
    "interests", "profiency", ["areaOfFocus", "checkboxes", ["Community Ambassador", "DevOps", "Other"]],
    ["interestToShareContribution", "radio", ["Yes", "Eventually", "No"]],
    ["expect", "bool"], ["highlighted", "bool"], ["paid", "bool"], ["affiliated", "bool"], "help"],
};

function ctl(name, type, value, extra = {}) {
  return { name, type, value, checked: false, disabled: false, ...extra, hasAttribute: (a) => a !== "value" || extra.valueAttr !== false };
}
/* The controls of a form, filled with that form's sample values. */
function controls(name) {
  const v = SAMPLES[name];
  return DOM[name].flatMap((c) => {
    const [n, kind, opts] = Array.isArray(c) ? c : [c, "text"];
    if (kind === "hidden") return [ctl(n, "hidden", opts)];
    if (kind === "radio") return opts.map((o) => ctl(n, "radio", o, { checked: v[n] === o }));
    if (kind === "checkboxes") return opts.map((o) => ctl(n, "checkbox", o, { checked: (v[n] || []).includes(o) }));
    if (kind === "bool") return [ctl(n, "checkbox", "on", { checked: !!v[n], valueAttr: false })];
    return [ctl(n, "text", v[n] ?? "")];
  });
}
function hugoRequest(name) {
  const spec = forms[name];
  let values = collect(controls(name), spec.order);
  if (spec.shape) values = SHAPES[spec.shape](values);
  return { url: params.paths[spec.type], body: JSON.stringify(toMarketingBody(values, spec.type)) };
}

test("the controls above are the fields data/forms declares, in the same order", () => {
  for (const [name, dom] of Object.entries(DOM)) {
    const spec = forms[name];
    const declared = [...(spec.extends ? forms[spec.extends].names : []), ...spec.names];
    const rendered = dom.map((c) => (Array.isArray(c) ? c[0] : c)).filter((n) => n !== HP && !(["scope", "message"].includes(n) && name === "questionnaire"));
    assert.deepEqual(rendered, declared, name);
  }
});

test("every data/forms form has a Gatsby fixture, and every fixture a form", () => {
  const names = Object.keys(forms).filter((n) => n !== "common");
  assert.deepEqual(names.sort(), Object.keys(GATSBY).sort());
});

for (const name of Object.keys(GATSBY)) {
  test(`${name}: same endpoint and byte-identical JSON body as Gatsby`, () => {
    assert.deepEqual(hugoRequest(name), GATSBY[name]);
  });
}

test("the writing program body without optional answers matches Gatsby", () => {
  const v = collect([ctl("email", "text", "ada@example.com"), ctl("name", "text", "Ada"), ctl("slack", "radio", "no", { checked: true }),
    ctl("slackName", "text", ""), ctl("content", "radio", "tutorial", { checked: true }), ctl("title", "text", ""), ctl("details", "text", ""),
    ctl("comment", "text", ""), ctl("company_website", "text", "")]);
  assert.equal(JSON.stringify(toMarketingBody(contentBody(v), "contact")),
    "{\"email\":\"ada@example.com\",\"firstName\":\"Ada\",\"lastName\":\"Ada\",\"subject\":\"Writing program: tutorial\",\"message\":\"Content type: tutorial\\nSlack member: no\",\"scope\":\"Community\",\"company_website\":\"\"}");
});

test("a filled honeypot is sent as company_website, in its place", () => {
  const body = toMarketingBody(collect([ctl("EMAIL", "email", "bot@example.com"), ctl("company_website", "text", "spam.example")]), "footer-subscribe");
  assert.equal(JSON.stringify(body), "{\"email\":\"bot@example.com\",\"company_website\":\"spam.example\",\"interests\":[\"community-newsletter\"]}");
});

test("collect: unchecked boolean checkbox is false, empty checkbox group is [], unchecked radios are \"\"", () => {
  assert.deepEqual(collect([ctl("ok", "checkbox", "on", { valueAttr: false }), ctl("p", "checkbox", "a"), ctl("r", "radio", "x"), ctl("b", "submit", "")]),
    { ok: false, p: [], r: "" });
  assert.deepEqual(Object.keys(collect([ctl("b", "text", ""), ctl("a", "text", "")], ["a", "z"])), ["a", "b"]);
});

test("endpoints: every form type resolves through hugo.yaml params.forms to the Gatsby FORM_CATALOG path", () => {
  assert.equal(params.base, "https://cloud.layer5.io");
  assert.equal(params.preferences, "/api/marketing/preferences");
  const catalog = { // Gatsby client.js FORM_CATALOG: form type → path
    "footer-subscribe": "/api/marketing/subscribe", "community-call": "/api/marketing/forms/community-call", contact: "/api/marketing/forms/contact",
    questionnaire: "/api/marketing/forms/questionnaire", newcomers: "/api/marketing/forms/newcomers", "epsma-book": "/api/marketing/forms/epsma-book",
    "open-source-pricing": "/api/marketing/forms/open-source-pricing", "docker-extension": "/api/marketing/forms/docker-extension",
    "kanvas-beta": "/api/marketing/forms/kanvas-beta", "playground-beta": "/api/marketing/forms/playground-beta", unsubscribe: "/api/marketing/forms/unsubscribe",
  };
  assert.deepEqual(params.paths, catalog);
  for (const [name, spec] of Object.entries(forms)) if (name !== "common") assert.ok(params.paths[spec.type], `${name}: no path for ${spec.type}`);
});

test("every form the templates render names a data/forms file; no template or Markdown hard-codes the API", () => {
  const files = [];
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : files.push(`${d}/${e.name}`)));
  walk("layouts"); walk("content");
  for (const f of files) {
    const src = read(f);
    assert.doesNotMatch(src, /api\/marketing|data-newsletter|data-marketing-form/, f);
    for (const m of src.matchAll(/"form(?:-attrs)?\.html" \(dict[^)]*?"form" "([\w-]+)"/g)) assert.ok(forms[m[1]], `${f}: no data/forms/${m[1]}.yaml`);
  }
});

test("main.js keeps only the form loader", () => {
  const main = read("assets/js/main.js");
  assert.doesNotMatch(main, /fetch\(|toBody|data-newsletter|marketing-form/);
  assert.match(main, /form\[data-form-src\]/);
  assert.match(read("layouts/partials/form-src.html"), /"targetPath" "js\/islands\/form\.js"/);
});

test("validation rules use the Gatsby messages", () => {
  assert.equal(RULES["email-lead"]("ada@example"), "Please enter a valid email address");
  assert.equal(RULES["email-lead"]("ada@duck.com"), "Use of this email address is not allowed. Please enter a non-anonymous email address / domain.");
  assert.equal(RULES["email-lead"]("ada@tuta.io"), "Use of this email address is not allowed. Please enter a non-anonymous email address / domain.");
  assert.equal(RULES["email-lead"]("Ada@Example.com"), "");
  assert.equal(RULES.role(""), "Please select role as applicable");
  assert.equal(RULES.role("Student"), "");
  assert.equal(RULES["email-newcomer"](""), "Required");
  assert.equal(RULES["email-newcomer"]("nope"), "Please enter a valid email address");
  assert.equal(RULES.slack(""), "Please fill in this field");
  assert.equal(RULES.content(""), "Please provide your choice of content.");
  assert.equal(RULES.filled("  "), "Kindly fill all the required details");
  assert.equal(RULES.picture(""), "");
  assert.equal(RULES.picture("   "), "");
  assert.equal(RULES.picture("https://example.com/me.PNG"), "");
  assert.equal(RULES.picture("https://avatars.githubusercontent.com/u/12345.png?size=200"), "");
  assert.equal(RULES.picture("https://cdn.example.com/assets/photo.webp#avatar"), "");
  assert.equal(RULES.picture("https://example.com/avatar.%70ng"), "");
  assert.equal(RULES.picture("https://example.com/profile?file=avatar.png"), "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).");
  assert.equal(RULES.picture("https://example.com/photo.png/profile"), "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).");
  assert.equal(RULES.picture("https://example.com/me.pdf"), "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).");
  assert.equal(RULES.picture("data:image/png;base64,AA"), "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.");
  assert.equal(RULES.picture("DATA:image/png;base64,AA.png"), "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.");
  assert.equal(RULES.picture("javascript:alert(1).png"), "Please enter a URL starting with http:// or https:// to an image file.");
  assert.equal(RULES.picture("ftp://files.example.com/photo.png"), "Please enter a URL starting with http:// or https:// to an image file.");
  assert.equal(RULES.picture("not a url"), "Please enter a URL to an image file.");
  assert.equal(RULES.picture("https://example.com/avatar.%E0%A4%A.png"), "Please enter a URL to an image file.");
  assert.match(RULES.picture("https://drive.google.com/open?id=1"), /direct Google Drive file link/);
  assert.match(RULES.picture("https://DRIVE.GOOGLE.COM/file/d/abc123?next=/view"), /direct Google Drive file link/);
  assert.equal(RULES.picture("https://drive.google.com/file/d/abc/view"), "");
  assert.equal(RULES.picture("https://drive.google.com/file/d/abc/view?usp=sharing"), "");
  assert.equal(RULES.picture("https://drive.google.com/file/d/abc/uc?export=download"), "");
  assert.equal(RULES.picture("https://drive.google.com/file/d/abc/uc"), "");
  assert.equal(RULES.picture("https://evil.example/drive.google.com/file/d/abc/view"), "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).");
});

test("fieldError: HTML5 validity first (data-msg only when valueMissing), then the custom rule", () => {
  assert.equal(fieldError({ valid: false, validationMessage: "Fill out this field." }, ""), "Fill out this field.");
  assert.equal(fieldError({ valid: false, valueMissing: true, validationMessage: "Fill out this field.", msg: "Please fill-in this field" }, ""), "Please fill-in this field");
  assert.equal(fieldError({ valid: false, valueMissing: false, validationMessage: "Please enter an email address.", msg: "Please fill-in this field" }, "user@"), "Please enter an email address.");
  assert.equal(fieldError({ valid: false, valueMissing: false, validationMessage: "Please match the requested format.", msg: "Please fill-in this field" }, "Jean-Luc"), "Please match the requested format.");
  assert.equal(fieldError({ valid: false, valueMissing: false, validationMessage: "", msg: "Please fill-in this field" }, "user@"), "Please enter a valid value.");
  assert.equal(fieldError({ valid: false, valueMissing: true, validationMessage: "", msg: "" }, ""), "Please fill in this field.");
  assert.equal(fieldError({ valid: false, validationMessage: "Fill out this field.", msg: "Please fill-in this field" }, ""), "Please fill-in this field");
  assert.equal(fieldError({ valid: false, validationMessage: "Please enter an email address.", msg: "Please fill-in this field" }, "user@"), "Please enter an email address.");
  assert.equal(fieldError({ valid: true, rule: "role" }, ""), "Please select role as applicable");
  assert.equal(fieldError({ valid: true, rule: "role" }, "Sales"), "");
  assert.equal(fieldError({ valid: true }, "x"), "");
});

test("fields carry the Gatsby validation attributes", () => {
  const has = (form, re) => assert.match(forms[form].src, re, form);
  has("newsletter", /name: EMAIL,.*msg: Please fill-in this field/);
  has("community-call", /name: EMAIL,.*msg: Please fill-in this field/);
  has("common", /pattern: '\^\[\\p\{L\}\]\+\(''\[\\p\{L\}\]\*\)\?/);
  has("common", /name: org, label: Organization \/ Company \/ School, star: true, autocomplete/); // * shown, not required (Gatsby)
  has("common", /validate: role/);
  has("common", /name: email,.*validate: email-lead/);
  has("event", /name: firstname,.*pattern: '\[A-Za-z\]\{1,32\}'/);
  has("event", /name: email,.*type: email/);
  has("newcomers", /name: firstname,.*pattern: '\[A-Za-z\\s\]\{1,32\}', msg: Please fill-in this field/);
  has("newcomers", /name: picture,.*validate: picture/);
  has("newcomers", /name: interestToShareContribution,.*type: radio, required: true/);
  has("content", /name: email,.*type: email/);
  has("content", /name: slack,.*validate: slack/);
  has("questionnaire", /name: email,.*validate: filled/);
});

test("newcomers github and twitter URL patterns compile under v/u flags and validate profile URLs", () => {
  const newcomerSrc = forms.newcomers.src;
  const fieldLine = (name) => {
    const m = new RegExp(`^.*name: ${name},.*$`, "m").exec(newcomerSrc);
    assert.ok(m, `missing ${name} field in data/forms/newcomers.yaml`);
    return m[0];
  };
  const patternOf = (line) => {
    const m = /pattern:\s*'([^']+)'/.exec(line);
    assert.ok(m, `missing pattern in line: ${line}`);
    return m[1];
  };

  const ghLine = fieldLine("github");
  const twLine = fieldLine("twitter");
  assert.doesNotMatch(ghLine, /\brequired:\s*true\b/, "github field must stay optional");
  assert.doesNotMatch(twLine, /\brequired:\s*true\b/, "twitter field must stay optional");

  const ghPattern = patternOf(ghLine);
  const twPattern = patternOf(twLine);
  for (const flag of ["v", "u"]) {
    assert.doesNotThrow(() => new RegExp(`^(?:${ghPattern})$`, flag));
    assert.doesNotThrow(() => new RegExp(`^(?:${twPattern})$`, flag));
  }

  const matchesOptional = (pat, val) => val === "" || new RegExp(`^(?:${pat})$`, "v").test(val);
  for (const url of [
    "",
    "https://github.com/Prakhar1Ojha",
    "http://github.com/Prakhar1Ojha",
    "https://github.com/Prakhar1Ojha/",
    "https://www.github.com/Prakhar1Ojha/",
    "https://GitHub.com/Prakhar1Ojha",
    "HTTPS://WWW.GITHUB.COM/layer5-io/",
    "https://github.com/user-name-1",
  ]) {
    assert.equal(matchesOptional(ghPattern, url), true, `github should accept ${url}`);
  }
  for (const url of [
    "https://github.com/user_name-1",
    "https://github.com/foo^bar",
    "https://github.com/foo[bar]",
    "https://github.com/foo`bar",
    "https://wwwXgithub.com/Prakhar1Ojha",
    "https://githubXcom/Prakhar1Ojha",
    "https://github.com/",
    "https://github.com/layer5io/layer5",
  ]) {
    assert.equal(matchesOptional(ghPattern, url), false, `github should reject ${url}`);
  }

  for (const url of [
    "",
    "https://twitter.com/layer5",
    "https://x.com/layer5",
    "https://x.com/layer5/",
    "https://twitter.com/layer5_io/",
    "https://www.X.com/layer5",
    "HTTPS://WWW.Twitter.COM/Layer5/",
  ]) {
    assert.equal(matchesOptional(twPattern, url), true, `twitter should accept ${url}`);
  }
  for (const url of [
    "https://twitter.com/foo^bar",
    "https://x.com/foo[bar]",
    "https://wwwXtwitter.com/layer5",
    "https://xXcom/layer5",
    "https://x.com/",
    "https://x.com/layer5/status/1",
  ]) {
    assert.equal(matchesOptional(twPattern, url), false, `twitter should reject ${url}`);
  }
});

test("success and error messages match Gatsby", async () => {
  assert.equal(submissionMessage("footer-subscribe", {}), "Thanks for subscribing.");
  assert.equal(submissionMessage("community-call", {}), "Thanks. You are registered.");
  assert.equal(submissionMessage("contact", {}), "Thanks. We received your submission.");
  assert.equal(submissionMessage("unsubscribe", { status: "unsubscribed" }), "You have been unsubscribed.");
  assert.equal(submissionMessage("unsubscribe", { status: "suppressed" }), "This address is not subscribed.");
  const res = (status, json, headers = {}) => ({ status, ok: false, headers: { get: (h) => headers[h] ?? null }, json: async () => {
    if (json === undefined) throw new Error("no body"); return json;
  } });
  assert.equal(await errorMessageFrom(res(429, undefined, { "Retry-After": "30" })), "Too many submissions. Please wait 30 seconds and try again.");
  assert.equal(await errorMessageFrom(res(429)), "Too many submissions. Please wait and try again.");
  assert.equal(await errorMessageFrom(res(400, { long_description: "Email\r\nis invalid" })), "Email is invalid");
  assert.equal(await errorMessageFrom(res(400, { long_description: "<b>x</b>" })), "Please check the form and try again.");
  assert.equal(await errorMessageFrom(res(500)), "We could not submit this form. Please try again.");
  assert.equal(await errorMessageFrom(res(503)), "We could not submit this form. Please try again.");
});

test("submitMarketing sends the Gatsby request", async () => {
  let seen;
  const result = await submitMarketing("https://cloud.layer5.io/api/marketing/subscribe", { email: "a@b.co" }, async (url, init) => {
    seen = { url, init };
    return { ok: true, json: async () => ({ status: "subscribed" }) };
  });
  assert.deepEqual(result, { status: "subscribed" });
  assert.deepEqual(seen, { url: "https://cloud.layer5.io/api/marketing/subscribe", init: {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, credentials: "omit", body: "{\"email\":\"a@b.co\"}" } });
  await assert.rejects(submitMarketing("u", {}, async () => {
    throw new TypeError("offline");
  }), { message: NETWORK_ERROR });
  assert.deepEqual(await submitMarketing("u", {}, async () => ({ ok: true, json: async () => {
    throw new Error("empty");
  } })), { status: "accepted", notified: false });
});
