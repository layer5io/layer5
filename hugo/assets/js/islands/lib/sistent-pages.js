/* Pure helpers for the sistent/pages island (unit-tested in scripts/test/sistent-pages.test.mjs). */

/* js-search's SimpleTokenizer + LowerCaseSanitizer: lower-case words split on anything but letters, digits, - and '. */
export const tokenize = (text) =>
  String(text || "")
    .toLowerCase()
    .split(/[^a-zа-яё0-9\-']+/i)
    .filter(Boolean);

/* Live (useDataList: js-search PrefixIndexStrategy + TfIdfSearchIndex on `name`) keeps a document when EVERY query
   token is a prefix of one of its name tokens. An empty query keeps everything. */
export function matchesQuery(name, query) {
  const q = tokenize(query);
  if (!q.length) return true;
  const words = tokenize(name);
  return q.every((t) => words.some((w) => w.startsWith(t)));
}

/* Copy-to-clipboard, with the textarea fallback of src/components/CodeBlock/copy-to-clipboard.js. Rejects on failure. */
export async function copyText(str, doc = document, nav = navigator) {
  if (nav.clipboard && typeof nav.clipboard.writeText === "function") {
    await nav.clipboard.writeText(str);
    return;
  }
  const ta = doc.createElement("textarea");
  ta.value = str;
  ta.setAttribute("readonly", "");
  ta.style.position = "absolute";
  ta.style.left = "-9999px";
  doc.body.appendChild(ta);
  try {
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    if (!doc.execCommand("copy"))
      throw new Error(
        "document.execCommand(\"copy\") was rejected by the browser",
      );
  } finally {
    doc.body.removeChild(ta);
  }
}
