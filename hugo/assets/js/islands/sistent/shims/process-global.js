// Must be the first import of docs.jsx: @sistent/sistent reads bare `process.env.X` (RTK_CLOUD_ENDPOINT_PREFIX, DEBUG,
// DRAGGABLE_DEBUG) at load. partials/islands.html only defines process.env.NODE_ENV, so give the page an empty
// `process` before the Sistent dist runs (esbuild evaluates imported modules in import order).
if (typeof globalThis.process === "undefined") globalThis.process = { env: {} };
else if (!globalThis.process.env) globalThis.process.env = {};
