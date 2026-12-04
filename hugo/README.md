# layer5.io on Hugo — Proof of Concept

This repository is a proof of concept (POC) for migrating [layer5.io](https://layer5.io) from Gatsby to Hugo. The current Gatsby site build is resource-heavy, leading to high memory usage and slow CI build times; this Hugo version is being built in parallel to deliver near-instant builds. Parity with the current site comes first, with no redesign.

> **Tracking epic**: [layer5io/layer5#8297](https://github.com/layer5io/layer5/issues/8297) | **Community chat**: [Layer5 Slack](https://slack.layer5.io)

## How the migration works

- **Converting content**: An automated script converts legacy MDX content into standard Hugo Markdown with YAML front matter.
- **Rebuilding components**: React and Gatsby components are ported to lightweight, reusable Hugo shortcodes.
- **Protecting URLs**: `make verify-urls` checks every URL the live site serves (sitemap, `redirects.yaml`, `redirect_from`, a Gatsby `public/` build) against the Hugo build. CI fails on any missing URL that isn't in the shrinking allow-list.
- **Safe cutover**: The Gatsby site is kept operational as an immediate rollback target until the Hugo migration passes all checks.

## Status

| Piece | Status | Notes |
|---|---|---|
| Site build | **Working** | Compiles clean HTML into `public/` with zero template errors. |
| Tooling tests | **Passing** | All unit tests in `scripts/test/` pass (`make test`); CI runs them on every PR. |
| Content | **In progress** | Collections are being converted from `../src/collections`; see `/migration/`. |
| Redirects | **HTML alias stubs** | Hugo `aliases` → `<alias>/index.html` meta-refresh stubs, the same as Gatsby today. No `_redirects` (GitHub Pages ignores it). See [docs/DECISIONS.md](docs/DECISIONS.md). |
| URL parity | **Reporting** | `make verify-urls` prints `MISSING: N` per collection; the allow-list in `scripts/verify-urls.allow.txt` shrinks as Phase 3 lands. |
| Build metrics | **Measured in CI** | The `hugo-migration` job summary shows Hugo cold/warm wall time and peak RSS (`/usr/bin/time -v`); a manual run with `gatsby_baseline: true` adds the Gatsby numbers next to them. |

> [!WARNING]
> Only numbers from the CI job summary (GitHub-hosted `ubuntu-24.04`, `gnu-time-max-rss`) are official. Plan targets (< 6 s, < 250 MB) are goals, not measurements.

## Quick start

### Prerequisites
- **Hugo Extended `0.162.1`**: the version CI pins (`HUGO_VERSION` in `.github/workflows/hugo-migration.yml`). Anything `>= 0.156` builds (templates use `hugo.Data`).
- **Node.js**: Version 18 or newer (used solely for tooling in `scripts/` and Pagefind).
- **Make**: Standard command runner.
*(Verified on Linux and Windows x64.)*

```bash
make serve           # Start local dev server with live reload at http://localhost:1313/
make test            # Run all migration tooling unit tests
make build           # Compile minified production site to ./public
make bench           # 1,210-page synthetic build benchmark (peak RSS on Linux/macOS, approx Go memory on Windows)
make index           # Build Pagefind search index (needs network for npx on first run)
make url-inventory   # Every URL that must keep working → .bench/url-inventory.json (needs network for the live sitemap)
make verify-urls     # Build, then report MISSING per collection against the inventory (PUBLIC=<dir> to build elsewhere)
make pages-inventory # Regenerate data/pages-inventory.yaml from ../src/pages
make migrate-dry     # Dry-run MDX converter against layer5 collections (reads ../src/collections)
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
- [ ] `make test` passes (all tests).
- [ ] Verified in both light and dark theme modes.
- [ ] URL parity is preserved (`make verify-urls` passes; delete the allow-list lines your change makes stale, never add any).
- [ ] [docs/CHEATSHEET.md](docs/CHEATSHEET.md) updated if shortcodes or attributes changed.

## Repo map

| Path | Description |
|---|---|
| `layouts/` | Hugo templates for home, sections, handbook, members, and partials. |
| `layouts/shortcodes/` | Hugo shortcodes replacing React components (`button`, `terminal`, `accordion`, etc.). |
| `assets/` | Site styling (CSS variables mapped to Sistent tokens) and client-side scripts (`main.js`). |
| `static/js/` | Optional libraries (`topology.js`, `calendar.js`) loaded only on pages requiring them. |
| `content/` | Sample content bundles (`blog/`, `handbook/`, `members/`, `integrations/`). |
| `data/migration.json` | Migration metrics and collection counts displayed on `/migration/`. |
| `data/pages-inventory.yaml` | Generated inventory of the hand-written `src/pages` routes, grouped by Phase 3 issue (shown on `/migration/`). |
| `layouts/alias.html` | Redirect stub for page `aliases` (meta refresh + canonical), matching the Gatsby stubs. |
| `scripts/` | Tooling: `migrate-mdx.mjs` (converter), `url-inventory.mjs` + `verify-urls.mjs` (URL parity; allow-list in `verify-urls.allow.txt`), `pages-inventory.mjs`, `bench.mjs` (benchmark), `ci-summary.mjs` (CI build metrics). |
| `docs/` | Decisions, contributor cheatsheet, starter issues, demo script, maintainer notes, and first-run report. |
| `../.github/workflows/hugo-migration.yml` | CI: tests, timed cold/warm builds, URL parity, link check, synthetic benchmark, and an optional Gatsby baseline. |

## Decisions

Recorded in [docs/DECISIONS.md](docs/DECISIONS.md); both are **proposed, awaiting maintainer confirmation**:

- **Hosting**: stay on GitHub Pages for the cutover. **Redirects**: Hugo `aliases` as HTML stubs (`layouts/alias.html`), no `_redirects`. **Trailing slash**: `/path/` for canonical, sitemap and internal links.
- **Section owners** for the hand-written pages (P3-10 … P3-13).

## URL parity

1. `make url-inventory` collects every URL with its sources: the live sitemap (`sitemap-index.xml` and children), `../src/utils/redirects.yaml`, `redirect_from` in collection front matter, and, with `GATSBY_PUBLIC=<dir>`, every `index.html` in a Gatsby build (the `gatsby-baseline` CI job uploads its inventory as an artifact).
2. `make verify-urls` builds the site and checks each URL: it passes when `public/<path>/index.html` exists, as a page or an alias stub. Output is `MISSING: N` per collection.
3. Missing URLs listed in `scripts/verify-urls.allow.txt` (exact paths, or prefixes ending in `*`) don't fail the build. The file only shrinks: CI rejects pull requests that add lines, and `verify-urls` lists stale entries to delete. When a Phase 3 issue lands, delete its lines so that collection becomes a hard gate.

## Build metrics

The `build` job times a cold Hugo build (empty `resources/_gen`) and a warm one (`resources/_gen` restored by `actions/cache`, keyed on the image sources) with `/usr/bin/time -v`. Run the workflow manually with `gatsby_baseline: true` to also time `npm run build` of the Gatsby site (`gatsby_ref`, default `master`) on the same runner; the `summary` job then prints both side by side. `data/migration.json` `measured` only takes numbers copied from that summary.

## Design notes

- **Zero third-party requests on normal pages**: Uses system fonts, inline SVGs, and no tracking scripts.
- **Token-based theme**: CSS variables provide dark/light modes and map cleanly to Sistent design tokens.
- **Accessibility floor**: Visible focus states, keyboard navigation, skip links, and `prefers-reduced-motion` support.

## Learn more

- [docs/CHEATSHEET.md](docs/CHEATSHEET.md) — Go template syntax for React and Gatsby developers.
- [docs/FIRST_RUN_REPORT.md](docs/FIRST_RUN_REPORT.md) — Initial verification, bug fixes, and benchmark details.
- [docs/MAINTAINER_NOTES.md](docs/MAINTAINER_NOTES.md) — Project lead handover notes and meeting recommendations.
- [docs/PLAN_FEEDBACK.md](docs/PLAN_FEEDBACK.md) — Technical review and critique of the migration plan.
- `/migration/` — Live migration burndown dashboard powered by `data/migration.json`.

## Glossary

- **Hugo**: A fast static site generator written in Go that compiles Markdown into HTML.
- **Shortcode**: A reusable Hugo template tag (e.g. `{{< button >}}`) used inside Markdown.
- **Front matter**: Metadata block at the top of a Markdown file (title, slug, date, aliases).
- **Page bundle**: A directory containing an `index.md` file along with its co-located assets and images.
- **MDX**: Markdown with embedded React components, used by the existing Gatsby site.
- **Pagefind**: A lightweight client-side search library that indexes static HTML output.
