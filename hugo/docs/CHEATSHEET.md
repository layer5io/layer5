# Contributor cheatsheet (Go templates for people who know React)

| You used to write | You now write |
|---|---|
| `<Button url="/join">Join</Button>` | `{{< button url="/join" text="Join" >}}` |
| `<Button $secondary title="RSVP" $url="https://…" $external={true} />` | `{{< button text="RSVP" url="https://…" variant="secondary" external="true" >}}` (variants: default, `primary`, `secondary`, `outlined`; `primary="true"` etc. also work) |
| `<CTA_FullWidth title="…" buttonText="…" />` | `{{< cta-fullwidth title="…" button_text="…" button_url="…" >}}` |
| `<CTA_FullWidth image={img} heading="…" content="…" button_text="…" url="…" external_link={false} alt="…" />` | `{{< cta-fullwidth image="cta.webp" heading="…" content="…" button_text="…" url="…" external_link="false" alt="…" >}}` (+ `secondary_button_text`/`secondary_button_url`, `category="Community"`) — never closed |
| `<Blockquote quote="…" person="…" title="…" />` | `{{< blockquote quote="…" person="…" title="…" />}}` — must be closed or self-closed (`/>`) |
| `<BlockquoteAlt quote="…" person="…" title="…" />` | `{{< blockquote variant="alt" quote="…" person="…" title="…" />}}` |
| `<InlineQuotes quote="…" person="…" title="…" image={img} />` | `{{< blockquote variant="inline" quote="…" person="…" title="…" image="avatar.webp" />}}` |
| `<Callout type="tip" title="…">body</Callout>` | `{{< callout type="tip" title="…" >}}Markdown body{{< /callout >}}` (types: note, tip, warning, caution, important) |
| `<PlaygroundCTA />` · `<DockerExtensionCTA />` | `{{< playground-cta >}}` · `{{< docker-extension-cta >}}` — never closed |
| `<MeetTheMaintainer>…</MeetTheMaintainer>` | `{{< meet-the-maintainer >}}…{{< /meet-the-maintainer >}}` (keep the `<div class="interviewer">` / `interviewee` blocks) |
| `<CodeBlock code={…} language="bash" />` | a fenced block: ` ```bash ` … ` ``` ` (highlighted; Copy button strips leading `$ `) |
| `gatsby-plugin-image` / `@svgr` SVG | `{{ partial "image.html" (dict "page" . "src" "x.webp" "alt" "…") }}` (`decorative=true`, `dark="x-dark.webp"`, `inline=true` for currentColor SVG, `eager=true` for the hero) |
| `thumbnail` + `darkthumbnail` (or `_svg`) | `{{ partial "image-thumbnail.html" (dict "page" . "alt" .Title) }}` — both images, switched by `[data-theme]` |
| List / single page templates | `layout: card-grid`, `layout: article`, `layout: sidebar-doc` (or `partial "shells/<name>.html"`); section parts go in `partials/hooks/<section>/<hook>.html` |
| `<Terminal code="…" />` | `{{< terminal >}}…{{< /terminal >}}` |
| `<Accordion><AccordionItem title="Q">A</AccordionItem></Accordion>` | `{{< accordion >}}{{< accordion-item title="Q" >}}A{{< /accordion-item >}}{{< /accordion >}}` |
| `<Card title url>body</Card>` | `{{< card title="…" url="…" >}}body{{< /card >}}` |
| Cytoscape graph component | `{{< topology name="meshery" >}}` + `data/topologies/meshery.json` |
| FullCalendar component | `{{< calendar >}}` (reads `content/events/`) |
| `gatsby-image` | `{{ partial "responsive-image.html" (dict "page" . "src" "cover.png" "alt" "…") }}` |
| `redirect_from:` front matter | `aliases:` (migration script renames it) |
| `<Link to="/x">text</Link>` | `[text](/x)` in Markdown; `<a href="/x">…</a>` inside raw HTML (the converter picks) |
| `<BlogWrapper>` … `<ProjectWrapper>` around the page | nothing: the section layout supplies the wrapper |
| `type:` / `published: false` / `permalink:` in front matter | `content_type:` / `draft: true` / an explicit `url:` (the converter computes it) |
| `import img from "../../assets/images/x.svg"` + `<img src={img} />` | copy `x.svg` into the page bundle and write `<img src="x.svg" alt="…">` |
| GraphQL page query | `{{ range where site.RegularPages "Section" "blog" }}` |
| `useState` + conditional render | plain HTML + `data-*` hooks in `assets/js/main.js` |

## Rules of thumb
- **Shortcode attribute names are snake_case** (`button_text`). The migration script converts camelCase for you.
- `{{< >}}` passes inner content through raw (use for code); `{{% %}}` renders inner Markdown. Components use `{{< >}}` and call `markdownify` where Markdown is wanted.
- Content lives in **page bundles**: `content/blog/my-post/index.md` + images next to it.
- One-line fix for "my page 404s": check `url:` in the page's front matter. Every page sets its live URL there, with a trailing slash (there is no `permalinks:` block); `draft: true` or `build: { render: never }` means Gatsby built no page either.
- Images (hybrid rule): a file used by one page lives **in that page's bundle** and is referenced by its bare name (`thumbnail: cover.webp`). Shared images used by layouts go in `assets/images/` with the same sub-path as `src/assets/images/` (front matter writes `/images/<path>`). Files that need a fixed URL (`brand/`, `press/`, `fonts/`) go in `static/`. Never point at `../` or `src/`: copy the file into the bundle.
- Run `make serve`. Errors name the file and line; shortcode errors show the page that called them.

## Add a shortcode in 5 minutes
1. `layouts/shortcodes/my-thing.html` — read params with `.Get "name"`, body with `.Inner`.
2. Add it to `COMPONENTS` in `scripts/migrate-mdx.mjs` and a case in `scripts/test/`.
3. Use it in a page, run `make serve`, run `make test`.
4. Tick it off in `data/migration.json` → it appears on `/migration/`.
