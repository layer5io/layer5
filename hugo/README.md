# layer5.io on Hugo — Proof of Concept

This repository is a proof of concept (POC) for migrating [layer5.io](https://layer5.io) from Gatsby to Hugo. The current Gatsby site build is resource-heavy, leading to high memory usage and slow CI build times; this Hugo version is being built in parallel to deliver near-instant builds. Parity with the current site comes first, with no redesign.

> **Tracking epic**: [layer5io/layer5#8297](https://github.com/layer5io/layer5/issues/8297) | **Community chat**: [Layer5 Slack](https://slack.layer5.io)

## How the migration works

- **Converting content**: An automated script converts legacy MDX content into standard Hugo Markdown with YAML front matter.
- **Rebuilding components**: React and Gatsby components are ported to lightweight, reusable Hugo shortcodes.
- **Protecting URLs**: A verification tool checks every URL the live Gatsby site serves against the new site to ensure zero 404s.
- **Safe cutover**: The Gatsby site is kept operational as an immediate rollback target until the Hugo migration passes all checks.

## Status

| Piece | Status | Notes |
|---|---|---|
| Site build | **Working** | Compiles clean HTML into `public/` with zero template errors. |
| Tooling tests | **Passing** | All unit tests in `scripts/test/` pass (`make test`); one is skipped on case-insensitive filesystems such as macOS. CI runs them on every PR. |
| Sample content | **Placeholder** | Minimal sample content to test components; real content will migrate from `layer5`. |
| Redirects | **Working** | Hugo `aliases` generate HTML stubs (meta refresh + canonical). GitHub Pages ignores `_redirects`, so none is generated. |
| Performance benchmarks | **Informal** | Windows numbers are approximate Go memory; true peak RSS is only measured on Linux CI. |
| Build metrics | **Measured in CI** | The `hugo-migration` job summary shows Hugo cold/warm wall time and peak RSS (`/usr/bin/time -v`). A manual run with `gatsby_baseline: true` adds the Gatsby numbers next to them. See "Build metrics" below. |

> [!WARNING]
> No performance figure in this repo should be treated as an official result yet. Plan targets (< 6 s, < 250 MB) are goals, not measurements.

## Quick start

### Prerequisites
- **Hugo Extended**: Minimum `0.157.0` (required for `reflect.IsImageResourceProcessable`, `hugo.Data`, and `hugo.Sites`); CI pins `0.162.1` (`.github/workflows/hugo-migration.yml`, `.github/workflows/build-hugo-preview.yml`).
- **Node.js**: Version 18 or newer, for the tooling in `scripts/`, Pagefind, and `npm ci` of the npm packages that the JS islands bundle (FullCalendar, Cytoscape, Sistent, …). Run `npm ci` in `hugo/` before `hugo`; `make serve` and `make build` run it when `package-lock.json` changes, and CI runs it before every build. Without it, `js.Build` cannot resolve the islands' imports and the build fails.
- **Make**: Standard command runner.
*(Verified on Windows x64; native macOS and Linux environments are untested on this dev machine).*

```bash
make serve         # Start local dev server with live reload at http://localhost:1313/ (verified on Windows)
make test          # Run all migration tooling unit tests (verified on Windows)
make build         # Compile minified production site to ./public (verified on Windows)
make bench         # Run 1,210-page synthetic build benchmark (verified on Windows; approx Go memory)
make index         # build + Pagefind search index (config: pagefind.yml; pagefind from node_modules)
make verify-urls   # Build, then report live URLs Hugo would 404, per collection (see "Keeping every URL working")
make links         # Internal link check of ./public; links to live pages not built yet are reported as "pending"
make migrate-dry   # Dry-run MDX converter against layer5 collections (reads ../src/collections)
```

## How to contribute

1. **Find or claim an issue**: Look for issues labelled `area/hugo-migration` in [layer5io/layer5 issues](https://github.com/layer5io/layer5/issues) and comment to claim one.
2. **Fork and branch**: Fork [layer5io/layer5](https://github.com/layer5io/layer5), clone your fork, and check out the `hugo` branch:
   ```bash
   git clone https://github.com/<your-username>/layer5.git
   cd layer5
   git checkout hugo
   git checkout -b feature/your-feature-name
   cd hugo
   ```
3. **Make your change**: Work inside `hugo/`. Keep changes minimal. Run `make serve` to test locally and `make test` to ensure tooling passes.
4. **Visual checks**: For any visual or layout changes, attach before/after screenshots in both light and dark mode.
5. **Open a PR**: Open a pull request against the `hugo` branch of `layer5io/layer5` (not `master`), referencing the issue (e.g., `Refs layer5io/layer5#123`). Sign off your commits (`git commit -s`); check CONTRIBUTING in `layer5io/layer5` for the current rules.
6. **Review**: A maintainer will review your pull request.

### Definition of Done for PRs
- [ ] `make serve` runs without template or build errors.
- [ ] `make test` passes (all tests pass).
- [ ] Verified in both light and dark theme modes.
- [ ] URL parity is preserved (`make verify-urls` clean for touched collections).
- [ ] [docs/CHEATSHEET.md](docs/CHEATSHEET.md) updated if shortcodes or attributes changed.

## Repo map

| Path | Description |
|---|---|
| `layouts/` | Hugo templates for home, sections, handbook, members, and partials. |
| `layouts/shortcodes/` | Hugo shortcodes replacing React components (`button`, `terminal`, `accordion`, etc.). |
| `assets/css/` | `main.css` (tokens mapped to Sistent, base, header, footer, buttons), `quotes-callouts.css`, `collections.css`, `components.css` (code blocks, CTA, theme-aware images, Sistent placeholder) and `layouts.css` (page shells, collection card, pager), all linked from `layouts/partials/head.html`. Per-area styles live in `assets/css/sections/<name>.css` and load only on pages whose section, type or layout is `<name>`, or that list it in front matter `styles:` (scripts: `assets/js/sections/`, `scripts:`). |
| `assets/js/` | `site.js`, the one bundle every page loads (≤ 5 KB gzip): it imports `main.js` (theme, header, search), `cookie-consent.mjs` (consent-gated analytics), `account.js` (signed-in header menu) and `content.js` (code-block copy). `sections/<name>.js` are small per-area scripts (see `assets/css/` above). `islands/<name>.js` are page-scoped JS islands, see [JS islands](#js-islands). |
| `data/nav.yaml`, `data/footer.yaml` | Header and footer links, CTA buttons, signed-in menu and social links. |
| `layouts/_default/{article,card-grid,sidebar-doc}.html` | Page shells (`layout:` in front matter); section hooks in `layouts/partials/hooks/<section>/`. Demo: `/migration/shells/`. |
| `static/js/` | Optional libraries (`topology.js`, `calendar.js`) loaded only on pages requiring them. |
| `content/` | Sample content bundles (`blog/`, `handbook/`, `members/`, `integrations/`). |
| `data/migration.json` | Migration metrics and collection counts displayed on `/migration/`. |
| `scripts/` | Tooling: `migrate-mdx.mjs` (converter), `verify-urls.mjs` (URL checker), `bench.mjs` (benchmark). |
| `docs/` | Contributor cheatsheet, starter issues, demo script, maintainer notes, and first-run report. |
| `../.github/workflows/hugo-migration.yml` | CI: tests, converter report and idempotency, timed cold/warm builds, Pagefind, link check, synthetic benchmark, URL parity, and an optional Gatsby baseline. |

## Design notes

- **No third-party requests before consent**: self-hosted fonts (`../static/fonts`, mounted in `hugo.yaml`), inline SVGs, and Google Tag Manager only after the visitor accepts cookies, in production, when `HUGO_PARAMS_ANALYTICS_GTMID` is set.
- **Token-based theme**: CSS variables provide dark/light modes and map cleanly to Sistent design tokens.
- **Accessibility floor**: Visible focus states, keyboard navigation, skip links, and `prefers-reduced-motion` support.

## JS islands

Interactive features (carousels, calendar, graphs, forms, search, live data, Sistent demos) are islands: one entry per
feature, `assets/js/islands/<name>.js` (or `.jsx`), loaded only on pages that need it.

1. Write the markup as plain HTML that works, or shows a clear fallback, without JavaScript, with a `data-island="<name>"` hook.
2. In the shortcode or partial that writes it, declare the island: `{{ partial "island.html" (dict "page" .Page "name" "<name>") }}`.
   A whole page can declare islands in front matter instead: `islands: [<name>]`.
3. `layouts/partials/islands.html` (rendered once from `scripts.html` at the end of `baseof`) bundles each declared island
   with `js.Build` (esbuild: ESM, es2019, minified), fingerprints it and loads it with `<script type="module">` and SRI.

npm imports resolve from `hugo/node_modules` (pin versions in `hugo/package.json`, run `npm ci` first). Shared helpers
(`whenVisible`, `reducedMotion`, theme tracking) live in `assets/js/islands/lib/` and are bundled into each island that
imports them. Every island gets the same build options, so per-page settings go in `data-*` attributes. Don't declare
an island from a `partialCached` partial: the cached call skips the declaration.

`scripts/js-budget.mjs` reports the gzip JS of the pages in `scripts/js-budget.urls` in the CI summary, and fails when the
JS every page loads (`assets/js/site.js`, no islands) is over 5 KB gzip.

## Keeping every URL working

Every URL that works on layer5.io today must keep working after the cutover, either as a page or as a redirect.

- `make url-inventory` writes `.bench/url-inventory.json`, one row per live URL with the sources that list it. The main source is the Gatsby build deployed to the `gh-pages` branch: every `index.html` and other HTML file there is a URL. Only its file list is fetched, so no Gatsby build is needed. It also reads the live sitemap, `src/utils/redirects.yaml` and `redirect_from` in `src/collections`. To use a local `gatsby build` instead, run `node scripts/url-inventory.mjs --gatsby-public ../public`.
- `make verify-urls` builds the site and checks each URL against `public/`. A URL passes when Hugo writes a page there or an alias stub (`<path>/index.html` with `http-equiv="refresh"`). It prints `MISSING: N` for each collection. `make check-urls` runs the same check on an existing `public/`.
- CI runs the check on every PR to `hugo` in the `verify-urls` job and uploads the full list as the `url-report` artifact.
- Collections listed in `scripts/verify-urls.allow` are only reported. When a collection's Phase 3 issue closes, delete its line in the same PR. From then on a missing URL in that collection fails CI. The list only ever shrinks.

## Build metrics

The `build` job times a cold Hugo build (empty resource dir and module cache) and a warm one (`resources/_gen`
restored by `actions/cache`, keyed on the image sources) with `/usr/bin/time -v`. `scripts/ci-summary.mjs` turns the
output into a table on the job summary (wall time, peak RSS, pages). Run the workflow manually with
`gatsby_baseline: true` to also build the Gatsby site (`gatsby_ref`, default `master`) on the same runner type; the
`summary` job then shows both side by side. Only these CI numbers are official.

## Learn more

- [docs/CHEATSHEET.md](docs/CHEATSHEET.md) — Go template syntax for React and Gatsby developers.
- [docs/FIRST_RUN_REPORT.md](docs/FIRST_RUN_REPORT.md) — Initial verification, bug fixes, and benchmark details.
- [docs/MAINTAINER_NOTES.md](docs/MAINTAINER_NOTES.md) — Project lead handover notes and meeting recommendations.
- [docs/PLAN_FEEDBACK.md](docs/PLAN_FEEDBACK.md) — Technical review and critique of the migration plan.
- [docs/PR_PREVIEWS.md](docs/PR_PREVIEWS.md) — PR preview builds.
- `/migration/` — Live migration burndown dashboard powered by `data/migration.json`. Linked from the header outside production; `/migration/shortcodes/` and `/migration/shells/` show every shortcode and page shell.

## Glossary

- **Hugo**: A fast static site generator written in Go that compiles Markdown into HTML.
- **Shortcode**: A reusable Hugo template tag (e.g. `{{< button >}}`) used inside Markdown.
- **Front matter**: Metadata block at the top of a Markdown file (title, slug, date, aliases).
- **Page bundle**: A directory containing an `index.md` file along with its co-located assets and images.
- **MDX**: Markdown with embedded React components, used by the existing Gatsby site.
- **Pagefind**: A lightweight client-side search library that indexes static HTML output.

## Hosting and redirects

**Decision (2026-11-03, #8307):**

- **Hosting:** GitHub Pages stays in production for the cutover. Only the build
  step changes, so no DNS change is needed. PR previews (`pr-preview/`) and
  `.well-known/` keep working. Cloudflare will be revisited after cutover as a
  separate project.
- **Redirects:** Hugo `aliases` generate HTML stubs (meta refresh + canonical),
  the same mechanism as today. GitHub Pages ignores `_redirects`, so the
  `Redirects` output format is not used.
  `layouts/alias.html` writes them in the exact form `gatsby-plugin-meta-redirect`
  writes today; `content/redirects/` (layout `redirect`) holds the
  `redirects.yaml` entries that have no page of their own.
- **Trailing slashes:** canonical, `og:url`, sitemap and internal links use
  `/path/` (Hugo's default), which returns `200`. Old slash-less URLs keep
  working via the GitHub Pages `301`.

**Deploy notes:** `.github/workflows/build-and-deploy-site.yml` deploys with
`clean: true`; `pr-preview`, `hugo-preview` and `.well-known` are excluded from
cleaning and must stay excluded.
