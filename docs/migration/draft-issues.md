# Draft GitHub Issues for Untracked Cutover Steps

The following cutover steps requested for the Gatsby -> Hugo migration are not yet tracked by dedicated open issues in `layer5io/layer5` (existing open tracking issues: `#8297` epic, `#8746` artifact size, `#8751` decoupled PR previews).

---

## Draft 1: 5-Browser Walkthrough & Lee Sign-Off Gate

- **Title:** `[Hugo] Complete 5-browser walkthrough and sign-off gate prior to cutover`
- **Labels:** `area/hugo-migration`, `kind/chore`
- **Body:**
  ```markdown
  ### Summary
  Complete the 5-browser visual/functional walkthrough on the hosted Hugo preview (`#8656`) and obtain explicit sign-off from @leecalcote before executing the production cutover (`docs/migration/cutover-runbook.md`, Step 0).

  ### Checklist
  - [ ] Walkthrough completed across 5 browsers (Chrome, Firefox, Safari, Edge, mobile/Brave) in light and dark themes
  - [ ] Remaining UI/UX inconsistencies resolved or explicitly deferred
  - [ ] `docs/migration/MIGRATION_PLAN.md` reviewed
  - [ ] Explicit sign-off from @leecalcote recorded on this issue
  ```

---

## Draft 2: Fork Dry-Run & Rollback Verification

- **Title:** `[Hugo] Execute fork dry-run of cutover workflows and rollback procedure`
- **Labels:** `area/hugo-migration`, `kind/chore`
- **Body:**
  ```markdown
  ### Summary
  Validate the cutover workflow changes (`chore/hugo-cutover-readiness`) and both rollback paths (Option A Pages branch switch, Option B `git revert` + Pages source restore) on a fork before touching `layer5io/layer5`.

  ### Checklist
  - [ ] Follow `docs/migration/cutover-runbook.md` Section 6 on a personal fork
  - [ ] Verify `build-and-deploy-site.yml`, `checks.yml`, `build-hugo-preview.yml`, and `hugo-migration.yml` pass
  - [ ] Test Rollback Option A (switch Pages source back to `gh-pages`)
  - [ ] Test Rollback Option B (`git revert` on `master` + restore Pages source to `gh-pages`)
  - [ ] Update `MIGRATION_PLAN.md` and `cutover-runbook.md` to mark Dry-Run & Rollback as verified
  ```

---

## Draft 3: Cutover-Day Execution & Gatsby Archive Tag

- **Title:** `[Hugo] Execute production Gatsby -> Hugo cutover on master`
- **Labels:** `area/hugo-migration`, `kind/chore`
- **Body:**
  ```markdown
  ### Summary
  Execute the production cutover from Gatsby to Hugo following `docs/migration/cutover-runbook.md` after Step 0 sign-off and fork dry-run pass.

  ### Checklist
  - [ ] Freeze merges and confirm no in-flight `pages-deployment` runs
  - [ ] Tag final Gatsby `master` commit as `gatsby-final-2026-12`
  - [ ] Set `GTM_ID=GTM-PS26QB9` Actions variable
  - [ ] Switch Settings -> Pages -> Source to **GitHub Actions**
  - [ ] Merge `chore/hugo-cutover-readiness` -> `hugo` -> `master`
  - [ ] Verify `Deploy Hugo site to Pages` succeeds (< 1 GB artifact) and `https://layer5.io/` serves HTTP 200 with `Allow: /` and no `noindex`
  ```

---

## Draft 4: Post-Cutover SEO/Analytics Validation & Preview Workflow Cleanup

- **Title:** `[Hugo] Post-cutover GSC/GA4 verification and retire deploy-hugo-preview.yml`
- **Labels:** `area/hugo-migration`, `kind/chore`
- **Body:**
  ```markdown
  ### Summary
  Complete post-cutover SEO/analytics verification (`docs/migration/seo-analytics-checklist.md`) and clean up transition-only preview workflows once `master` uses `build-hugo-preview.yml` + `deploy-site-preview.yml`.

  ### Checklist
  - [ ] Resubmit `https://layer5.io/sitemap-index.xml` in Google Search Console
  - [ ] Run Google Tag Assistant / GA4 Realtime verification (cookie consent gating + `GTM-PS26QB9`)
  - [ ] Complete +24h, +1w, and +4w GSC coverage/404/traffic parity checks
  - [ ] Retire `.github/workflows/deploy-hugo-preview.yml` in a follow-up PR on `master`
  - [ ] Remove the `CONVERTER_REPORT.md` freshness check (`.github/workflows/hugo-migration.yml`) after cutover
  ```
