# URL and Link Parity Report (Gatsby -> Hugo)

## Scope & Verification Basis
- **Hugo build:** Locally built from `chore/hugo-cutover-readiness` (branched from `origin/hugo` at `a07f699481f4`) via `hugo --minify --gc` (`1,446` pages, `6` paginator pages, `65` aliases, `1,517` total HTML files in `hugo/public/`).
- **Gatsby baseline:** **Local `gatsby build` on `master`: unverified** (Gatsby `node_modules/` and `public/` were not built locally). Instead, parity was measured against the live deployed Gatsby production artifact on `origin/gh-pages` (`4c90719d`, excluding `pr-preview/`, `hugo-preview/`, `dev-404-page/`, and `404*`). To verify against a fresh local Gatsby build, run `npm ci && npm run build` on `master` and pass `--gatsby-public public` to `hugo/scripts/cutover-parity.mjs`.
- **Tooling:** `hugo/scripts/cutover-parity.mjs` (extending `hugo/scripts/verify-urls.mjs` and `hugo/scripts/check-links.mjs`).

## Summary Counts

| Metric | Count | Notes |
| --- | ---: | --- |
| Gatsby sitemap URLs (`sitemap-0.xml`) | 1,384 | Includes `/_gatsby/slices/_gatsby-scripts-1.html` |
| Gatsby built HTML pages (`gh-pages` non-stub) | 1,392 | Plus 115 `meta-refresh` alias stubs |
| Gatsby combined unique URLs | 1,392 | Union of sitemap + non-stub HTML |
| Hugo sitemap URLs (`sitemap-0.xml`) | 1,383 | Matches Gatsby minus `/_gatsby/slices/_gatsby-scripts-1.html` |
| Gatsby URLs resolved in Hugo (HTTP 200 page) | 1,391 | `99.93%` of combined unique URLs |
| Gatsby URLs resolved in Hugo (alias stub) | 0 | All 1,391 live non-stub URLs are direct 200 pages |
| Gatsby URLs missing in Hugo | 1 | `/_gatsby/slices/_gatsby-scripts-1.html` (Gatsby internal slice artifact, not a user page) |
| Extra URLs in Hugo sitemap vs. Gatsby | 0 | Zero unexpected sitemap additions |
| Case mismatches (exact Linux path check) | 0 | Verified case-sensitively |

### Per-Collection Breakdown
All 11 content collections (`blog`: 188, `events`: 64, `handbook`: 18, `integrations`: 383, `learn`: 88, `members`: 287, `news`: 43, `pages`: 67, `programs`: 43, `resources`: 49, `sistent`: 153) have **0 missing URLs**. Only `files` reports 1 missing (`/_gatsby/slices/_gatsby-scripts-1.html`).

## Internal `<a href>` Crawl (Gatsby HTML -> Hugo)
Crawled every `<a href>` across all 1,392 Gatsby HTML pages + 115 alias stubs:
- **Unique normalized internal targets:** `902`
- **Resolved in Hugo:** `886` (`870` HTTP 200 pages/assets + `16` Hugo alias/meta-refresh stubs)
  - Includes all `167` Gatsby `gatsby-remark-images` `/static/<hash>.png|webp` lightbox `<a href>` targets (`33.87 MiB` total). Verified against live `https://layer5.io/static/...` (`167/167` returned HTTP `200`, `0` failed) and preserved verbatim in `hugo/static/static/` so Hugo serves them at their exact live URLs.
- **Case mismatches:** `0`
- **Broken in Hugo:** `16`
  - All `16` are pre-existing broken content/member/archive links (e.g., `/community/handbook/designer/`, `/community/members/anita-ihuman/`, `/community/members/saraj-krishna-singh/`, `/programs/hacktoberfest/2020/newcomer/`, `/service-mesh-management/kanvas/`). **All 16 already 404 on live Gatsby (`origin/gh-pages`)** — zero new broken-link regressions in Hugo.
- **Trailing-slash differences:** `709` raw Gatsby `<a href>` values omit the trailing `/` on non-file paths (e.g., `/blog/post` -> `/blog/post/`). GitHub Pages serves `dir/index.html` with a 301 trailing-slash redirect automatically, though canonicalizing internal links with `/` avoids the extra hop.
- **Uppercase characters in raw hrefs:** `15` raw hrefs contain uppercase characters — all are downloadable `.pdf`/`.zip` files or Gatsby `/static/` image filenames, not page routes.
- **Query-string internal hrefs:** `1` (`/resources?filter=Case%20Study`, pathname `/resources/` resolves 200 in Hugo).

## External Links (Rate-Limited Check)
- **Unique external `<a href>` URLs discovered in Gatsby HTML:** `3,153`
- **Verification status:** **Partially verified** — ran a rate-limited sample (`--check-external --max-external 100`, 6 concurrent workers, 250ms per-host cooldown):
  - **Checked:** `100` | **OK:** `74` | **Failed:** `26`
  - Failures in the sample include `SELF_SIGNED_CERT_IN_CHAIN` on `badges.layer5.io`, `cloud.layer5.io/login`, `docs.layer5.io` (TLS inspection/proxy in the test environment), `403` bot-blocks (`slack.layer5.io`, `kccncna20.sched.com`), and upstream `404`s (`bsky.app/profile/layer5.bsky.social`, `docs.buf.build/tour-8/`, `docs.meshery.io/guides/sample-apps`, `docs.meshery.io/service-meshes`, `github.com/meshery/meshery/stargazers`).
- Run the full 3,153-URL external check in CI or locally via:
  ```bash
  node hugo/scripts/cutover-parity.mjs --gatsby-git <gh-pages-clone> --hugo-public hugo/public --check-external --json .bench/cutover-parity.json
  ```

## Redirect Map Format for GitHub Pages / Hugo
GitHub Pages is static hosting and **ignores server-side redirect files** (`_redirects`, `.htaccess`, `nginx.conf`). Redirects must be emitted as static HTML `<meta http-equiv="refresh">` + `<link rel="canonical">` stub pages.

This repository already implements this pattern via:
1. **Source redirect table:** `src/utils/redirects.yaml` (`fromPath` -> `toPath`)
2. **Stub generator:** `hugo/scripts/generate-redirects.mjs` (writes `hugo/content/redirects/*.md` with `layout: "redirect"`, resolving chains so no stub points to another stub)
3. **Page-level aliases:** `aliases:` frontmatter in Hugo Markdown files

**URLs needing new redirects at cutover:** `0` (the only missing Gatsby URL is `/_gatsby/slices/_gatsby-scripts-1.html`, which is a Gatsby runtime internal and must NOT be redirected). If any URL changes in future PRs, add an entry in `src/utils/redirects.yaml` (and re-run `generate-redirects.mjs`) or add `aliases:` in the target page's frontmatter:

```yaml
# Option A: src/utils/redirects.yaml (materialized by hugo/scripts/generate-redirects.mjs)
- fromPath: /old-path/
  toPath: /new-path/

# Option B: Hugo page frontmatter
aliases:
  - /old-path/
```
