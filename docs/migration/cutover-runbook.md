# Hugo Cutover Runbook

## 1. Workflow Inventory & Disposition

| Workflow File | Branch (`M`=`master`, `H`=`hugo`) | Classification | Cutover Action |
| --- | --- | --- | --- |
| `build-and-deploy-site.yml` | `M`, `H` | Gatsby -> **Hugo** | Switched to build `hugo/` (`0.162.1`), inject `HUGO_PARAMS_ANALYTICS_GTMID`, run Pagefind, and deploy via `actions/upload-pages-artifact` + `actions/deploy-pages` (decoupled from `gh-pages`). |
| `build-hugo-preview.yml` | `H` | Hugo-specific | Promoted to `branches: [master, hugo]` with `--environment preview` (excludes `.zip`/`.pdf` per `#8750`, emits `noindex`). |
| `deploy-site-preview.yml` | `M`, `H` | Shared / Hugo preview | Updated to consume `Build Hugo PR Preview`, use `hugo-preview` dir, and enforce `PREVIEW_RETENTION_LIMIT: 2` (`#8749`). |
| `build-site-preview.yaml` | `M`, `H` | Gatsby-only | **Removed** (replaced by `build-hugo-preview.yml`). |
| `deploy-hugo-preview.yml` | `M` | Transition-only | **Retire post-cutover** once `build-hugo-preview.yml` + `deploy-site-preview.yml` handle `master` PRs. |
| `sweep-gh-pages-previews.yml` | `M` | Shared (`gh-pages`) | Keep while `gh-pages` hosts PR previews (`#8749`); retire if previews move to a separate repo/provider (`#8751`). |
| `checks.yml` | `M`, `H` | Gatsby -> **Hugo** | Switched to Hugo unit tests (`scripts/test/*.test.mjs`), `hugo --minify --gc`, and `scripts/check-links.mjs`. |
| `lighthouseci.yml` | `M`, `H` | Gatsby-only | **Removed** (replaced by `hugo-lighthouse.yml`). |
| `hugo-lighthouse.yml` | `H` | Hugo-specific | Promoted `branches: [master]`; runs `scripts/js-budget.mjs` + LHCI budgets. |
| `hugo-migration.yml` | `H` | Hugo-specific | Promoted `branches: [master]`; runs `generate-converter-report.mjs`, `check-idempotency.mjs`, `ci-summary.mjs`, `check-redirects.mjs`, `js-budget.mjs`, `head-diff.mjs`, `check-links.mjs`, `url-inventory.mjs`. |
| `hugo-external-links.yml` | `H` | Hugo-specific | Dropped `ref: hugo` so weekly cron checks `master`. |
| `hugo-visual-diff.yml` | `H` | Hugo-specific | Keep manual/scheduled for post-cutover visual spot checks (`scripts/visual-diff.mjs`). |
| `broken-link-check.yml` | `M` | Gatsby-only | **Obsolete** (replaced by `hugo-external-links.yml` + `hugo-migration.yml`). |
| `security-audit.yml` | `M` | Gatsby/Node | Audit/update to target `hugo/package-lock.json` or retire if root `package.json` is archived. |
| `copilot-pr-handler.yml`, `feature-list.yml`, `label-commenter.yml`, `label-triggered.yml`, `labeler.yml`, `slack.yml` | `M`, `H` | Shared | Keep unchanged. |

## 2. Branch Strategy
1. **Preserve Gatsby history before cutover:** Create an annotated tag on the final Gatsby `master` commit:
   `git tag -a gatsby-final-2026-12 -m "Final Gatsby production state prior to Hugo cutover" && git push origin gatsby-final-2026-12`
   (Optionally create an `archive/gatsby-master` branch if contributors need a mutable reference.)
2. **Promote `hugo` -> `master`:** Open a PR from `hugo` (including `chore/hugo-cutover-readiness` workflow changes) into `master` (or fast-forward/merge commit on `master` with maintainer approval). Keep `hugo/` as the subdirectory on `master` initially so `hugo/hugo.yaml` (`edit.content_dir: hugo/content`, `layouts_dir: hugo/layouts`) and all workflow `working-directory: hugo` paths remain intact without a risky root-move during cutover.
3. **Pages deployment source:** Switch GitHub repo *Settings -> Pages -> Source* from `Deploy from a branch (gh-pages)` to `GitHub Actions` so `build-and-deploy-site.yml` deploys only `hugo/public` (~650 MiB) via `actions/deploy-pages` (`#8751`).

## 3. Cutover-Day Runbook

> **Trigger-order note:** `build-and-deploy-site.yml` triggers immediately on `push: branches: [master]`. Switch *Settings -> Pages -> Source* to **GitHub Actions** (Step 4) **before** merging `hugo` into `master` (Step 5) so the merge-triggered deploy succeeds on first run. Also note that `workflow_run` (`deploy-site-preview.yml`) only reads workflow definitions from the default branch (`master`); retire `deploy-hugo-preview.yml` in a follow-up PR *after* cutover.

| Step | Action | Owner | Est. Duration | Verification Command / Check |
| --- | --- | --- | ---: | --- |
| **0 (Gate)** | **Pre-Cutover Walkthrough & Sign-Off:** Complete 5-browser walkthrough (Chrome, Firefox, Safari, Edge, mobile/Brave) on hosted Hugo preview (`#8656`) and obtain **Lee Calcote's explicit sign-off** on walkthrough + `MIGRATION_PLAN.md`. **Do not proceed past Step 0 without sign-off.** | `[Lee Calcote / QA]` | — | Sign-off recorded in tracking issue / PR `#8656`. |
| **1** | Freeze merges to `master` and `hugo`; confirm no in-flight `pages-deployment` workflow runs; **rerun `cutover-parity.mjs` right before cutover**. | `[Release Lead]` | 4 min | `gh run list --workflow build-and-deploy-site.yml --limit 3` and `node hugo/scripts/cutover-parity.mjs ...` |
| **2** | Tag final Gatsby `master` commit (`gatsby-final-2026-12`) and push tag. | `[Release Lead]` | 1 min | `git ls-remote --tags origin gatsby-final-2026-12` |
| **3** | Set repo variable `GTM_ID=GTM-PS26QB9` (if not using default) in *Settings -> Secrets and variables -> Actions -> Variables*. | `[Repo Admin]` | 1 min | `gh variable list \| grep GTM_ID` |
| **4** | Switch *Settings -> Pages -> Source* to **GitHub Actions** (before merging to `master` so `push` deploy targets Actions Pages). | `[Repo Admin]` | 1 min | Confirm Pages UI shows "GitHub Actions". |
| **5** | Merge `chore/hugo-cutover-readiness` into `hugo`, then merge `hugo` PR into `master`. | `[Maintainer]` | 3 min | `git log -1 origin/master --oneline` |
| **6** | Watch the auto-triggered `Deploy Hugo site to Pages` (`build-and-deploy-site.yml`) run on `master` (or trigger via `workflow_dispatch`). | `[Release Lead]` | 4 min | `gh run watch` -> exit 0, artifact `< 1 GB`, `deploy-pages` green. |
| **7** | Verify live `https://layer5.io/` HTTP 200, `robots.txt` (`Allow: /`), no `noindex`, Pagefind search works, and **verify GTM (`GTM-PS26QB9`) + `page_view` fire on production** after cookie Accept (Tag Assistant / Network tab). | `[QA / SEO Owner]` | 3 min | `curl -sI https://layer5.io/ \| head -n 1` and `curl -s https://layer5.io/robots.txt` |
| **8** | Resubmit `https://layer5.io/sitemap-index.xml` in Google Search Console. | `[SEO Owner]` | 2 min | GSC Sitemaps shows `Success`. |

## 4. Proposed PR Preview Host After Pages Source Changes (`#8751`)
Once `layer5io/layer5` switches GitHub Pages source from `gh-pages` to **GitHub Actions**, `gh-pages` is no longer served under `https://layer5.io/hugo-preview/pr-N/`.
- **Recommended Host:** Dedicated preview repository `layer5io/layer5-previews` (GitHub Pages on `gh-pages` branch, served at `https://layer5io.github.io/layer5-previews/pr-<N>/` or custom subdomain `https://preview.layer5.io/pr-<N>/`).
  - **What is needed to set it up:**
    1. Create repository `layer5io/layer5-previews` with an initial `gh-pages` branch (empty `index.html` + `.nojekyll`).
    2. In `layer5io/layer5-previews` *Settings -> Pages*, enable **Deploy from a branch -> `gh-pages` / `(root)`**. *(Optional: add `CNAME` `preview.layer5.io` and a DNS `CNAME` record `preview.layer5.io -> layer5io.github.io`.)*
    3. Create a scoped GitHub App installation token or fine-grained PAT with `contents: write` on `layer5io/layer5-previews` and store it in `layer5io/layer5` as secret `PREVIEW_DEPLOY_TOKEN`.
    4. Update `PREVIEW_HOST` in `.github/workflows/build-hugo-preview.yml` (to `preview.layer5.io` or `layer5io.github.io/layer5-previews`) so `--baseURL` and `scripts/check-base-path.mjs` match.
    5. Update `.github/workflows/deploy-site-preview.yml` (`rossjrw/pr-preview-action` + cleanup step) to pass `repository: layer5io/layer5-previews` and `token: ${{ secrets.PREVIEW_DEPLOY_TOKEN }}`, keeping `PREVIEW_RETENTION_LIMIT: 2` (`#8749`) and `--environment preview` (`noindex` + `Disallow: /` + `.zip`/`.pdf` exclusion per `#8750`).
- **Alternative Host:** Cloudflare Pages / Netlify per-PR preview deployments (`pr-<N>.layer5-preview.pages.dev`), which eliminate `gh-pages` history growth entirely (requires connecting the GitHub repo in the provider dashboard).

## 5. Rollback Procedure (< 15 Minutes) — VERIFIED ON FORK
> **Status:** **Verified** on `PARTH-TUSSLE/layer5` (2026-12-15): Option A first pass ([`49472593635`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49472593635), `38s`), Option B rerun from Actions mode ([`49481363461`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49481363461) + [`49482194191`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49482194191)). **UNTESTED on fork:** custom-domain (`layer5.io`) + Enforce HTTPS check after Pages source switch.

If production shows broken rendering, missing pages, or analytics/SEO failure:
1. **Option A — Instant Pages Branch Rollback (~2 min, zero build wait):**
   - In GitHub *Settings -> Pages -> Source*, switch back from **GitHub Actions** to **Deploy from a branch -> `gh-pages` / `(root)`** (which serves `gh-pages` as of cutover time — the last known-good Gatsby production build), and click **Save** (or trigger `gh api -X POST repos/{owner}/{repo}/pages/builds` if `pages-build-deployment` does not start automatically).
   - Verify: `curl -sI https://layer5.io/ | head -n 1` returns `HTTP/2 200`, serves Gatsby HTML, and GitHub Pages custom domain remains `layer5.io` with **Enforce HTTPS** enabled.
2. **Option B — Revert `master` and Restore Pages Source (~10 min):**
   - Revert the cutover merge commit on `master`: `git revert -m 1 <merge-sha> && git push origin master` (or reset `master` to `gatsby-final-2026-12` if force-push is permitted).
   - In GitHub *Settings -> Pages -> Source*, switch back from **GitHub Actions** to **Deploy from a branch -> `gh-pages` / `(root)`** so Gatsby's `build-and-deploy-site.yml` (`JamesIves/github-pages-deploy-action` pushing to `gh-pages`) publishes to production again, and trigger `gh api -X POST repos/{owner}/{repo}/pages/builds` (or click **Save**) if needed.
   - Wait for the reverted `Deploy Gatsby site to Pages` run on `master` (and `pages-build-deployment`) to finish, then verify `curl -sI https://layer5.io/ | head -n 1` returns `HTTP/2 200`, serves Gatsby HTML, and GitHub Pages custom domain remains `layer5.io` with **Enforce HTTPS** enabled.
   - **Important before retrying cutover:** Because `git revert -m 1 <merge-sha>` leaves the `hugo` branch commits in `master`'s ancestry, **you must revert the revert commit (`git revert <revert-sha>`) before attempting the cutover again** (otherwise re-merging `hugo` will be a no-op for already-merged commits).

## 6. Fork Dry-Run Guide (with Rollback) — VERIFIED ON FORK
> **Status:** **Verified** on `PARTH-TUSSLE/layer5` (2026-12-15): Gatsby baseline ([`49464950824`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49464950824) + [`49465787919`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49465787919)), Hugo cutover rerun ([`49479929254`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49479929254)) + `hugo-migration` ([`49479929231`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49479929231), [`49480347332`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49480347332)), `checks.yml` ([`49480347232`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49480347232)), `build-hugo-preview.yml` ([`49480347430`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49480347430), and [`49501156358`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49501156358) on PR into `hugo`), Option A first pass ([`49472593635`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49472593635)), Option B Actions-mode rerun ([`49481363461`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49481363461) + [`49482194191`](https://github.com/PARTH-TUSSLE/layer5/actions/runs/49482194191)). **UNTESTED on fork:** `layer5.io` custom-domain/HTTPS check.

Test the entire cutover and both rollback paths safely on a personal fork (`<your-user>/layer5`) before touching `layer5io/layer5`:
1. Push `master`, `hugo`, `gh-pages`, and `chore/hugo-cutover-readiness` to your fork:
   `git push fork origin/master:master origin/hugo:hugo origin/gh-pages:gh-pages chore/hugo-cutover-readiness:chore/hugo-cutover-readiness`
2. On your fork, enable GitHub Actions and set *Settings -> Pages -> Source* to **Deploy from a branch -> `gh-pages` / `(root)`** (mirroring current production). Verify `https://<your-user>.github.io/layer5/` serves Gatsby.
3. Switch your fork's *Settings -> Pages -> Source* to **GitHub Actions** (Step 4).
4. Merge `chore/hugo-cutover-readiness` -> `hugo` -> `master` on your fork (Step 5).
5. Watch `Deploy Hugo site to Pages` run on `fork/master` (note: remove or override `CNAME` on the fork so GitHub Pages serves at `https://<your-user>.github.io/layer5/`), and confirm `checks.yml`, `build-hugo-preview.yml`, and `hugo-migration.yml` pass.
6. **Dry-run Rollback Option A:** Switch fork *Settings -> Pages -> Source* back to **Deploy from a branch -> `gh-pages` / `(root)`** and verify the Gatsby site is restored.
7. **Dry-run Rollback Option B:** Switch fork Pages Source back to **GitHub Actions** (verify Hugo), then run `git revert -m 1 <merge-sha> && git push fork master`, switch fork Pages Source to **Deploy from a branch -> `gh-pages` / `(root)`**, wait for `Deploy Gatsby site to Pages` to complete, and verify Gatsby is live again.
