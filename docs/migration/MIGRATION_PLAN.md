# Layer5 Gatsby -> Hugo Migration Plan

Branch: `chore/hugo-cutover-readiness` (off `origin/hugo`)  
Target: `master` -> GitHub Pages (`https://layer5.io`)

## Status Overview

| Section | Status | Evidence / File Path | Owner | Risk if Skipped |
| --- | --- | --- | --- | --- |
| **1. Footprint and preview limits** | **In progress** (mitigations landed, decoupling drafted) | Issues [#8746](https://github.com/layer5io/layer5/issues/8746), [#8751](https://github.com/layer5io/layer5/issues/8751); PRs [#8749](https://github.com/layer5io/layer5/pull/8749), [#8750](https://github.com/layer5io/layer5/pull/8750); `.github/workflows/build-and-deploy-site.yml` | `[CI / Infra Owner]` | Pages deploy artifact exceeds GitHub's 1 GB limit and hits the 600s `deploy-pages` timeout. |
| **2. URL parity** | **In progress** (verified vs. `origin/gh-pages` `856f77346`: `1,392`/`1,393` 200, `886`/`902` internal links, `1,316`/`1,316` Edit links 200 vs `hugo`; **rerun right before cutover**) | [docs/migration/url-parity-report.md](url-parity-report.md), [hugo/scripts/cutover-parity.mjs](../../hugo/scripts/cutover-parity.mjs), [hugo/scripts/test/cutover-parity.test.mjs](../../hugo/scripts/test/cutover-parity.test.mjs) | `[Migration Lead]` | Broken legacy URLs cause 404 spikes, lost backlink equity, and search ranking drops. |
| **3. Sitemap, GSC, GA, and GTM** | **In progress** (local Hugo CDP test verified `GTM-PS26QB9` + `page_view` consent gating; live production GTM, Tag Assistant & GSC require cutover-day / human check) | [docs/migration/seo-analytics-checklist.md](seo-analytics-checklist.md), [hugo/layouts/partials/cookie-consent.html](../../hugo/layouts/partials/cookie-consent.html), [hugo/assets/js/cookie-consent.mjs](../../hugo/assets/js/cookie-consent.mjs) | `[SEO / Analytics Owner]` | Missing `HUGO_PARAMS_ANALYTICS_GTMID` silently drops all GA4/GTM tracking; accidental `preview` env deploys `Disallow: /` + `noindex`. |
| **4. Workflows and branches** | **In progress** (fork PR to `hugo` passed `Build Hugo PR Preview` `49501156358`; fork PR/`master` passed `hugo-migration`, `checks.yml`, `build-hugo-preview.yml`; preview host `layer5io/layer5-previews` proposed) | `.github/workflows/build-and-deploy-site.yml`, `.github/workflows/build-hugo-preview.yml`, `.github/workflows/deploy-site-preview.yml`, `.github/workflows/checks.yml` | `[CI / Maintainer]` | Production deploys continue building Gatsby or fail on missing scripts/branch triggers after `hugo` merges to `master`. |
| **5. Rollback** | **Verified on fork** (<15 min via Option A `gh-pages` switch or Option B `git revert` + `gh-pages` restore + build trigger; **custom-domain/HTTPS check UNTESTED on fork**) | [docs/migration/cutover-runbook.md#5-rollback-procedure--15-minutes--verified-on-fork](cutover-runbook.md#5-rollback-procedure--15-minutes--verified-on-fork) | `[Release Lead]` | Prolonged site outage or SEO damage if cutover hits an unexpected production issue. |
| **6. Cutover-day runbook & dry run** | **Verified on fork** (`PARTH-TUSSLE/layer5` passed Gatsby baseline, Hugo cutover rerun, Option A first-pass & Option B Actions-mode rerun; **custom-domain/HTTPS UNTESTED on fork**) | [docs/migration/cutover-runbook.md](cutover-runbook.md) | `[Release Lead]` | Uncoordinated merge, missing `GTM_ID` variable, or unreviewed UI regressions at cutover. |
| **7. Open risks** | **Tracked** (see below) | This document + linked checklists | `[Release Lead]` | Unmitigated surprises in external links, GTM triggers, or preview hosting. |

## Open Risks (Ranked by Severity)

1. **HIGH — Missing `HUGO_PARAMS_ANALYTICS_GTMID` or accidental `preview` flag in production:**
   `hugo/hugo.yaml` sets `params.analytics.gtmId: ""` by default, and `hugo/layouts/robots.txt` + `seo.html` emit `Disallow: /` + `noindex, nofollow` when `hugo.Environment == "preview"` or `HUGO_PREVIEW == "true"`.
   *Mitigation:* `build-and-deploy-site.yml` sets `HUGO_PARAMS_ANALYTICS_GTMID: ${{ vars.GTM_ID || 'GTM-PS26QB9' }}` and runs `hugo --minify --gc` without preview flags; verify `robots.txt` and Tag Assistant immediately after deploy.
2. **HIGH — PR preview hosting after switching Pages source to GitHub Actions (`#8751`):**
   Switching repo Pages source from `gh-pages` branch to `GitHub Actions` decouples production from PR previews, which also means `layer5.io/hugo-preview/pr-N/` will no longer be served by the main `layer5.io` Pages deployment unless previews are hosted on a separate repo/service (e.g., `layer5io/layer5-previews` or Cloudflare Pages).
   *Mitigation:* Decide preview host before cutover and set `PREVIEW_HOST` in `build-hugo-preview.yml` / `deploy-site-preview.yml`.
3. **MEDIUM — Sitemap & canonical trailing-slash shift (`1,383` URLs):**
   Gatsby emitted non-trailing-slash canonicals and sitemap `<loc>` entries; Hugo emits trailing-slash URLs (matching GitHub Pages' native 200 directory serving).
   *Mitigation:* Resubmit `https://layer5.io/sitemap-index.xml` in GSC immediately after cutover and monitor GSC *Indexing -> Pages* at +24h, +1w, and +4w.
4. **MEDIUM — Unverified local Gatsby `master` build & full 3,153-URL external link crawl:**
   URL parity was verified against live `origin/gh-pages` (`4c90719d`) rather than a fresh local `gatsby build`, and external link checking was run on a 100-URL rate-limited sample (74 OK, 26 failed/TLS-intercepted).
   *Mitigation:* Run `node hugo/scripts/cutover-parity.mjs --check-external` in CI or on a non-proxied runner, and execute the fork dry-run in `cutover-runbook.md` before cutover.
5. **LOW — Pre-existing broken internal links (`16` non-`/static/` content/member links):**
   All `16` remaining broken links already 404 on live Gatsby (`check-links.known`); all `167` `/static/` lightbox image links (`33.87 MiB`) were verified `200 OK` on live `layer5.io` and preserved in `hugo/static/static/`. Zero new broken-link regressions in Hugo.
