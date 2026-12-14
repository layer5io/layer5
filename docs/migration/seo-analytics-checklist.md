# SEO, Sitemap, and Analytics Validation Checklist (Gatsby -> Hugo)

## 1. Sitemap, Canonical, and `robots.txt` Diff

| Dimension | Gatsby (`master` / `gh-pages` `4c90719d`) | Hugo (`hugo` / `chore/hugo-cutover-readiness`) | Impact / Action |
| --- | --- | --- | --- |
| Sitemap index | `sitemap-index.xml` pointing to `https://layer5.io/sitemap-0.xml` | `sitemap-index.xml` pointing to `https://layer5.io/sitemap-0.xml` (`hugo/hugo.yaml`) | **Identical** (`sitemap-index.xml` is byte-for-byte identical). |
| Sitemap URL count (`sitemap-0.xml`) | `1,384` URLs | `1,383` URLs | Difference of `1` is Gatsby's internal `/_gatsby/slices/_gatsby-scripts-1.html` (must not exist in Hugo). |
| Sitemap & canonical trailing slashes | Non-root URLs **omit** trailing slash in `sitemap-0.xml` and `<link rel="canonical">` (e.g., `https://layer5.io/blog`) | Non-root URLs **include** trailing slash in `sitemap-0.xml` and `<link rel="canonical">` (e.g., `https://layer5.io/blog/`) | **Intentional improvement:** GitHub Pages serves `dir/index.html` with `/` and 301-redirects non-slash requests. Hugo's trailing-slash canonicals eliminate 301 hops on crawled URLs, but GSC will re-index canonicals from non-slash to trailing-slash. |
| `<lastmod>` in sitemap | Absent | Absent | **Identical** (`hugo/layouts/_default/sitemap.xml` / custom `SitemapPages` matches Gatsby). |
| `hreflang` | Absent (English-only site) | Absent | **Identical**. |
| Production `robots.txt` | `Allow: /`, `Disallow: /pr-preview/`, `Disallow: /hugo-preview/`, `Sitemap: https://layer5.io/sitemap-index.xml`, `Host: https://layer5.io` | `Allow: /`, `Disallow: /pr-preview/`, `Disallow: /hugo-preview/`, `Sitemap: https://layer5.io/sitemap-index.xml`, `Host: https://layer5.io` (`hugo/layouts/robots.txt`) | **Byte-for-byte identical** in production. |
| Preview `robots.txt` & `noindex` | `gatsby-plugin-robots-txt` omitted on preview builds (`!isPreviewBuild` in `gatsby-config.js`) | `hugo/layouts/robots.txt` emits `Disallow: /` and `hugo/layouts/partials/seo.html` emits `<meta name="robots" content="noindex, nofollow">` when `hugo.Environment == "preview"` or `HUGO_PREVIEW == "true"` | **Critical cutover check:** Production deploy MUST NOT pass `--environment preview` or `HUGO_PREVIEW=true`, or the entire production site will be `noindex` / `Disallow: /`. |

## 2. Analytics, GTM, and Cookie-Consent Audit

| Item | Gatsby (`master`) | Hugo (`hugo`) | Parity / Risk |
| --- | --- | --- | --- |
| GTM Container ID | Hardcoded `GTM-PS26QB9` in `gatsby-browser.js` (`L49`), no production env check | Empty default `params.analytics.gtmId: ""` in `hugo/hugo.yaml` (`L149`); injected via `HUGO_PARAMS_ANALYTICS_GTMID` into `data-gtm-id` (`hugo/layouts/partials/cookie-consent.html:1-6`) | **CRITICAL:** Production workflow MUST set `HUGO_PARAMS_ANALYTICS_GTMID: GTM-PS26QB9` (or `vars.GTM_ID`). Without it, GTM never loads. |
| GA4 Measurement ID | Loaded via `GTM-PS26QB9` (no standalone `gtag.js` in repo) | Loaded via `GTM-PS26QB9` (no standalone `gtag.js` in repo) | Same container; **unverified** inside live GTM/GA4 UI (requires human GTM Preview check). |
| Consent storage & banner | `localStorage` key `cookie_consent` (`'accepted'` / `'declined'`); banner opens when unset (`src/components/CookieConsent/index.js:60-69`, `gatsby-browser.js:8,25-27`) | `localStorage` key `cookie_consent` (`'accepted'` / `'declined'`); banner opens when unset (`hugo/assets/js/cookie-consent.mjs:1-4,40-44`) + `hugo.IsProduction` (`data-analytics-production="true"`) | **Parity** on storage key/values; Hugo additionally blocks GTM on non-production builds. |
| Reopen & cross-tab sync | Listens to `open-cookie-settings` (`CookieConsent/index.js:72-74`), dispatches `cookie-consent-changed`, listens to `storage` (`gatsby-browser.js:62-70`) | Listens to `open-cookie-settings` + `[data-cookie-settings]` clicks (`cookie-consent.mjs:94-101`), exposes `window.layer5CookieConsent` & `window.openCookieSettings` (`L118-119`), dispatches `cookie-consent-changed` (`L83`), listens to `storage` (`L103-108`) | **Parity** (Hugo preserves the exact event contract plus global helper API). |
| GTM load timing & `dataLayer` | Delays `initGTM()` by `3500ms` after `DOMContentLoaded` or first `scroll`/`mousemove`/`touchstart` (`gatsby-browser.js:10-23`); pushes `{ event: "gtm.js", "gtm.start": ..., "gtm.uniqueEventId": 0 }` inside `script.onload` (`L41-48`) | Runs `syncGtm()` immediately on `DOMContentLoaded` (via deferred `site.js`, no 3.5s delay, `cookie-consent.mjs:121-128`); pushes `{ 'gtm.start': Date.now(), event: 'gtm.js' }` **before** appending `<script>` (`L52-59`) | Hugo fires GTM earlier on repeat visits with existing consent and uses standard GTM pre-script `dataLayer.push` order. |
| Consent revocation | Calls `window.location.reload()` if GTM already initialized (`gatsby-browser.js:56-59`) | Calls `window.location.reload()` if GTM already initialized (`cookie-consent.mjs:67-71`) | **Identical**. |
| Custom `dataLayer` events | None found in `src/` | None found in `hugo/assets/js/` | Any custom events (form submits, outbound clicks) are managed inside GTM (`GTM-PS26QB9`), not hardcoded in site JS. |
| Other third-party scripts | Google Calendar API public key (`src/sections/Community/Calendar/index.js`), Layer5 Cloud API (`cloud.layer5.io`) | Same Google Calendar API key (`hugo/hugo.yaml` `L172-175`) and Layer5 Cloud endpoints (`hugo/hugo.yaml` `L155-182`) | **Parity confirmed** in config. |

### Code-Level Differences Found (with File Paths)
1. **GTM container configuration:** `gatsby-browser.js:49` hardcodes `GTM-PS26QB9`; `hugo/hugo.yaml:149` leaves `params.analytics.gtmId: ""` and `hugo/layouts/partials/cookie-consent.html:1-6` reads `site.Params.analytics.gtmId` only when `hugo.IsProduction` is true.
2. **GTM initialization trigger:** `gatsby-browser.js:10-23` defers `initGTM` by 3500ms or first interaction; `hugo/assets/js/cookie-consent.mjs:121-128` runs `syncGtm()` on `DOMContentLoaded`.
3. **Canonical & sitemap trailing slash:** `gatsby-config.js:126-134` + Gatsby `<Head>` emit non-trailing-slash URLs; `hugo/hugo.yaml` + `hugo/layouts/partials/seo.html` emit trailing-slash URLs.
4. **Preview `noindex`:** `gatsby-config.js:597` omits `gatsby-plugin-robots-txt` on previews; `hugo/layouts/robots.txt:3-4` emits `Disallow: /` and `hugo/layouts/partials/seo.html` emits `<meta name="robots" content="noindex, nofollow">` when `hugo.Environment == "preview"` or `HUGO_PREVIEW == "true"`.

## 3. Pre-Cutover Checklist (Human Actions)
- [ ] **Google Search Console (GSC) Ownership Verification:** Open GSC -> *Settings -> Ownership verification* for `https://layer5.io` (or `sc-domain:layer5.io`). Confirm verification uses DNS TXT or an external method (no `<meta name="google-site-verification">` or `google*.html` file exists in `gh-pages` root). If GSC is verified via GTM, confirm `HUGO_PARAMS_ANALYTICS_GTMID=GTM-PS26QB9` is set in the production workflow before cutover.
- [ ] **No GSC Change of Address Needed:** Confirm domain (`layer5.io`) and protocol (`https://`) are unchanged; do **not** submit a GSC Change of Address tool request.
- [ ] **Sitemap Resubmission Plan:** Prepare to re-submit `https://layer5.io/sitemap-index.xml` in GSC -> *Indexing -> Sitemaps* immediately after cutover so Googlebot picks up the trailing-slash canonicals cleanly.
- [ ] **GTM Preview / Tag Assistant Validation (Staging/Production-like Build):**
  1. Build Hugo with production flags and GTM enabled (`HUGO_PARAMS_ANALYTICS_GTMID=GTM-PS26QB9 hugo --minify --gc`) and serve locally or on a non-`preview`-env test URL.
  2. Open Google Tag Assistant (`tagassistant.google.com`) against the Hugo build.
  3. Verify **no GTM requests** fire before clicking *Accept* on the cookie banner (`localStorage.cookie_consent` unset or `declined`).
  4. Click *Accept*, confirm `gtm.js` (`GTM-PS26QB9`) loads, `dataLayer` receives `gtm.js` + GA4 `page_view`, and key conversion/click triggers configured in GTM still match Hugo's DOM selectors (e.g., form submits, CTA clicks).
  5. Test *Decline* / revocation via footer Cookie Settings and confirm page reloads without firing GTM.
- [ ] **Verify Production `robots.txt` & Meta Robots:** Before flipping `master`, verify the production workflow builds WITHOUT `--environment preview` and WITHOUT `HUGO_PREVIEW=true`.

## 4. Post-Cutover Monitoring Plan

| Window | Owner | Checks & Success Criteria | Escalation / Action |
| --- | --- | --- | --- |
| **+24 Hours** | `[SEO / Ops Owner]` | 1. `curl -s https://layer5.io/robots.txt` shows `Allow: /` (not `Disallow: /`).<br>2. `curl -s https://layer5.io/ \| grep -i noindex` returns empty.<br>3. `https://layer5.io/sitemap-index.xml` resubmitted in GSC with `Success` status and ~1,383 discovered URLs.<br>4. GA4 Realtime shows steady `page_view` volume comparable to pre-cutover baseline (no drop to 0). | If `robots.txt` has `Disallow: /` or `noindex` is present, fix env/flag immediately and redeploy. If GA4 is 0, check `HUGO_PARAMS_ANALYTICS_GTMID` in workflow. |
| **+1 Week** | `[SEO / Ops Owner]` | 1. GSC -> *Indexing -> Pages*: monitor *Not found (404)* and *Page with redirect* counts; verify no unexpected 404 spikes.<br>2. GSC -> *Crawls / Crawl stats*: check host status and response codes.<br>3. GA4: compare 7-day organic sessions, top landing pages, and key events week-over-week against pre-cutover baseline. | For any valid legacy URL returning 404, add a redirect entry to `src/utils/redirects.yaml` (or `aliases:` in Hugo frontmatter) and re-run `generate-redirects.mjs`. |
| **+4 Weeks** | `[SEO / Ops Owner]` | 1. GSC -> *Indexing -> Pages*: confirm Google has converged canonicals to trailing-slash URLs without duplicate-canonical warnings.<br>2. GSC -> *Performance*: compare 28-day clicks, impressions, and average position for top 50 queries.<br>3. GA4: verify conversion/event parity over full 28-day window. | Investigate any URL losing >20% impressions for title/description/schema regressions. |
