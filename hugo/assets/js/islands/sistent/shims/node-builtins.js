// Browser stand-in for the Node builtins (`path`, `process`, `url`) that @sistent/sistent's
// dist imports for code paths the docs never run. Same effect as Gatsby's webpack
// `resolve.fallback: { path: false, process: false, url: false }` in gatsby-node.js.
export default {};
export const fileURLToPath = undefined;
