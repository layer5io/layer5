/* Shared fetch for the "data-widget" island family: GET JSON from Layer5 Cloud with a timeout.
   Resolves to the parsed body, or null on any failure (offline, blocked, timeout, HTTP error, bad JSON), so a widget
   keeps its build-time fallback and the page logs nothing. One request per URL per page (callers share the promise). */
const cache = new Map();

export function getJSON(url, timeout = 8000) {
  if (!url) return Promise.resolve(null);
  if (!cache.has(url)) {
    cache.set(
      url,
      (async () => {
        const ctl =
          typeof AbortController === "function" ? new AbortController() : null;
        const timer = ctl && setTimeout(() => ctl.abort(), timeout);
        try {
          const res = await fetch(url, {
            signal: ctl ? ctl.signal : undefined,
            credentials: "omit",
          });
          return res.ok ? await res.json() : null;
        } catch {
          cache.delete(url); // a later call (e.g. "Load More" again) may retry
          return null;
        } finally {
          clearTimeout(timer);
        }
      })(),
    );
  }
  return cache.get(url);
}
