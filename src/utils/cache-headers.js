/* eslint-env node */

const IMMUTABLE_CACHE_CONTROL = "Cache-Control: public, max-age=31536000, immutable";
const REVALIDATE_CACHE_CONTROL = "Cache-Control: public, max-age=0, must-revalidate";

// Non-hashed paths placed after /*.js and /*.css so top-to-bottom _headers
// evaluation keeps mutable entrypoints, data files, and unhashed assets revalidating.
const REVALIDATE_GLOB_PATHS = [
  "/*.html",
  "/sw.js",
  "/app-data.json",
  "/page-data/*",
  "/embed-test/*",
  "/~partytown/*",
];

const IMMUTABLE_GLOB_PATHS = [
  "/static/*",
  "/*.js",
  "/*.css",
];

/**
 * Returns compact glob-based _headers rules for gatsby-plugin-netlify with
 * mergeCachingHeaders disabled, avoiding thousands of per-file chunk lines.
 */
const createNetlifyHeaders = () => ({
  "/*": [
    "X-Frame-Options: SAMEORIGIN",
    "Content-Security-Policy: frame-ancestors 'self'",
    REVALIDATE_CACHE_CONTROL,
  ],
  ...Object.fromEntries(
    IMMUTABLE_GLOB_PATHS.map((pattern) => [pattern, [IMMUTABLE_CACHE_CONTROL]])
  ),
  ...Object.fromEntries(
    REVALIDATE_GLOB_PATHS.map((pattern) => [pattern, [REVALIDATE_CACHE_CONTROL]])
  ),
});

module.exports = {
  IMMUTABLE_CACHE_CONTROL,
  REVALIDATE_CACHE_CONTROL,
  createNetlifyHeaders,
};
