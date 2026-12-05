# Contributor cheatsheet (Go templates for people who know React)

| You used to write | You now write |
|---|---|
| `<Button url="/join">Join</Button>` | `{{< button url="/join" text="Join" >}}` |
| `<Button $secondary title="RSVP" $url="https://…" />` | `{{< button text="RSVP" url="https://…" style="secondary" >}}` (styles: `primary` (default), `secondary`, `default`, `ghost`, `outline`, `invert`; `https://` links open in a new tab) |
| `<CTA_FullWidth title="…" buttonText="…" />` | `{{< cta-fullwidth title="…" button_text="…" button_url="…" >}}` |
| `<CTA_FullWidth image={img} heading="…" content="…" button_text="…" url="…" external_link={false} alt="…" />` | `{{< cta-fullwidth image="cta.webp" heading="…" content="…" button_text="…" url="…" external_link="false" alt="…" >}}` (+ `secondary_button_text`/`secondary_button_url`, `category="Community"`) — never closed |
| `<Blockquote quote="…" person="…" title="…" />` | `{{< blockquote quote="…" person="…" title="…" >}}` — never closed |
| `<BlockquoteAlt quote="…" person="…" title="…" />` | `{{< blockquote-alt quote="…" person="…" title="…" >}}` |
| `<InlineQuotes quote="…" person="…" title="…" image={img} />` | `{{< inline-quotes quote="…" person="…" title="…" image="avatar.webp" >}}` (`image`: a bundle file or a site path) |
| `<Callout type="tip" title="…">body</Callout>` | `{{< callout type="tip" title="…" >}}Markdown body{{< /callout >}}` (types: `note`, `tip`) |
| `<PlaygroundCTA />` · `<DockerExtensionCTA />` | `{{< playground-cta >}}` · `{{< docker-extension-cta >}}` — never closed |
| `<MeetTheMaintainer>…</MeetTheMaintainer>` | `{{< meet-the-maintainer >}}…{{< /meet-the-maintainer >}}` (keep the `<div class="interviewer">` / `interviewee` blocks) |
| `<CodeBlock code={…} language="bash" />` | a fenced block: ` ```bash ` … ` ``` ` (highlighted; Copy button strips leading `$ `) |
| `gatsby-plugin-image` / `@svgr` SVG | `{{ partial "image.html" (dict "page" . "src" "x.webp" "alt" "…") }}` (`decorative=true`, `dark="x-dark.webp"`, `inline=true` for currentColor SVG, `eager=true` for the hero) |
| `thumbnail` + `darkthumbnail` (or `_svg`) | `{{ partial "image-thumbnail.html" (dict "page" . "alt" .Title) }}` — both images, switched by `[data-theme]` |
| List / single page templates | the section layout (`layouts/<section>/`), or `layout: card-grid`, `layout: article`, `layout: sidebar-doc` (or `partial "shells/<name>.html"`); section parts go in `partials/hooks/<section>/<hook>.html` |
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
| `useState` + conditional render | plain HTML + a `data-island` hook and a JS island (`assets/js/islands/<name>.js`, README "JS islands") |

## Rules of thumb
- **Shortcode attribute names are snake_case** (`button_text`). The migration script converts camelCase for you.
- `{{< >}}` passes inner content through raw (use for code); `{{% %}}` renders inner Markdown. Components use `{{< >}}` and call `markdownify` where Markdown is wanted.
- Content lives in **page bundles**: `content/blog/my-post/index.md` + images next to it.
- One-line fix for "my page 404s": check `url:` in the page's front matter, then the `permalinks:` block in `hugo.yaml`. `draft: true` or `build: { render: never }` means Gatsby built no page either.
- Images (hybrid rule): a file used by one page lives **in that page's bundle** and is referenced by its bare name (`thumbnail: cover.webp`). Shared images used by layouts go in `assets/images/` with the same sub-path as `src/assets/images/` (front matter writes `/images/<path>`). Files that need a fixed URL (`brand/`, `press/`, `fonts/`) go in `static/`. Never point at `../` or `src/`: copy the file into the bundle.
- Run `make serve`. Errors name the file and line; shortcode errors show the page that called them.

## Where images go
| The image is… | Put it in | Use it with |
|---|---|---|
| used by one page (thumbnail, `darkthumbnail`, inline figure) | the page bundle, next to `index.md` | `thumbnail: cover.png` / `responsive-image.html` |
| shared by layouts (logos, icons, illustrations) | `assets/images/`, same sub-path as `src/assets/images/` | `resources.Get "images/…"` |
| a file that must keep its exact URL (brand kit, press, fonts) | `static/` | a plain `/path` link |

- Front matter never points outside the bundle. The migration script copies `../` images into the bundle and rewrites the path to the file name. If it can't (file missing, or the name is taken), it leaves the path and warns.
- SVGs are copied as-is; only raster images (PNG, JPG, WebP) get resized.

## Add a shortcode in 5 minutes
1. `layouts/shortcodes/my-thing.html` — read params with `.Get "name"`, body with `.Inner`.
2. Add it to `COMPONENTS` in `scripts/migrate-mdx.mjs` and a case in `scripts/test/`.
3. Use it in a page, run `make serve`, run `make test`.
4. Tick it off in `data/migration.json` → it appears on `/migration/`.


---

## Phase 2 · Shared Core Primitives

Shared UI primitives and design tokens defined in accordance with `hugo/DESIGN.md` (#8562) and Sistent. Always prefer these tokens and shared classes over hardcoding hex values or introducing ad-hoc styles.

### 1. Semantic Design Tokens

Available as CSS custom properties in both light and dark mode (`[data-theme="dark"]`):

| Token | Light | Dark | Role |
|---|---|---|---|
| `--color-bg` | `#FFFFFF` | `#121212` | Main page background |
| `--color-bg-muted` | `#EEEEEE` | `#212121` | Alternate section background |
| `--color-surface` | `#FFFFFF` | `#212121` | Cards and raised surfaces |
| `--color-nav-bg` | `#FFFFFF` | `#000000` | Navigation background |
| `--color-text` | `#000000` | `#FFFFFF` | Body text |
| `--color-heading` | `#1E2117` | `#FFFFFF` | Headings |
| `--color-primary` | `#3C494F` | `#FFFFFF` | Strong neutral UI and hover text |
| `--color-link` | `#007A6B` | `#00D3A9` | Text links |
| `--color-brand` | `#00D3A9` | `#00D3A9` | Caribbean Green brand accent |
| `--color-brand-strong` | `#007A6B` | `#00B39F` | Accessible green actions and focus ring |
| `--color-active` | `#3C494F` | `#3C494F` | Button hover and active state |
| `--color-highlight` | `#EBC017` | `#EBC017` | Saffron primary CTA |
| `--color-error` | `#D32F2F` | `#FF6B6B` | Error states |
| `--color-success` | `#237A57` | `#4CCB91` | Success states |
| `--color-warning` | `#7A5700` | `#EBC017` | Warning states |
| `--color-border` | `#D6D6D6` | `#424242` | Borders and dividers |
| `--color-scrollbar` | `#3C494F` | `#00D3A9` | Scrollbar thumb |

#### Spacing Scale (8px base)
`--space-0` (0), `--space-1` (2px), `--space-2` (4px), `--space-3` (8px), `--space-4` (16px), `--space-5` (24px), `--space-6` (32px), `--space-7` (40px), `--space-8` (48px), `--space-9` (56px), `--space-10` (64px), `--space-11` (72px), `--space-12` (80px).

#### Typography Tokens
- `--font-heading`: `"Qanelas Soft", sans-serif;`
- `--font-body`: `"Open Sans", sans-serif;`

---

### 2. Typography Scale

Headings use `--font-heading` (Qanelas Soft) and reduce automatically at `@media (max-width: 62rem)`:

| Element | Desktop | Mobile | Weight |
|---|---|---|---|
| `h1` | 3.125rem (50px) | 2.125rem (34px) | 700 |
| `h2` | 2.125rem (34px) | 1.75rem (28px) | 600 |
| `h3` | 1.75rem (28px) | 1.5rem (24px) | 500 |
| `h4` | 1.5rem (24px) | 1.25rem (20px) | 400 |
| `h5` | 1.25rem (20px) | 1.1rem (17.6px) | 300 |
| `h6` | 1rem (16px) | 1rem (16px) | 200 |
| Body | 1.125rem (18px) | 1rem (16px) | 400 |

---

### 3. Buttons

Buttons support both `<a>` links and `<button>` elements, transition over 450ms, and scale to 0.98 on active press.

#### CSS Classes
- `.btn`: Base button styling (`display: inline-flex`, `min-width: 170px`, `padding: 14px 20px`, `border-radius: 5px`, `font-size: 16px`).
- `.btn-primary` / `.btn--primary`: Saffron CTA (`background: var(--color-highlight)`).
- `.btn-default` / `.btn--default`: Accessible green action (`background: var(--color-brand-strong)`).
- `.btn-secondary` / `.btn--secondary` / `.btn-brand`: Caribbean Green (`background: var(--color-brand)`, dark text for accessible contrast).
- `.btn-ghost` / `.btn--ghost`: Surface button with border.
- `.btn-outline` / `.btn--outline`: Transparent with 2px heading-colored border.
- `.btn-invert`: Inverted dark button.

#### Hugo Partial
```go-html-template
{{ partial "button.html" (dict "url" "/learn" "text" "Explore" "style" "primary") }}
{{ partial "button.html" (dict "text" "Submit" "type" "submit" "style" "primary") }}
```

#### Markdown Shortcode
```markdown
{{< button url="/learn" text="Explore" style="primary" >}}
```

---

### 4. Cards

Cards render on `--color-surface` with `--shadow-card`, hover elevation `--shadow-card-hover`, and subtle 16:9 thumbnail zoom.

#### CSS Classes
- `.card`: Base card container (`border-radius: 0.5rem`).
- `.card__media`: 16:9 aspect-ratio container with image zoom on hover.
- `.card__body`: Content container (`padding: var(--space-4)`).
- `.card__title`: Heading link or text.
- `.card__text`: Card description.
- `.card__footer`: Action links (with hover-animated arrow).

#### Hugo Partial
```go-html-template
{{ partial "card.html" (dict "title" "Service Mesh Pattern" "content" "Learn patterns." "url" "/patterns" "image" "thumb.png") }}
```

#### Markdown Shortcode
```markdown
{{< card title="Service Mesh Pattern" url="/patterns" >}}
Learn patterns.
{{< /card >}}
```

---

### 5. Containers and Grids

Layout primitives adhere to the 12-column responsive grid with 15px column padding (30px gutter) and centered containers.

#### CSS Classes
- `.container`: Centered container (540px @ 576px, 720px @ 768px, 960px @ 992px, 1170px @ 1200px).
- `.container--fluid`: 100% wide container with 15px horizontal padding.
- `.row`: Flexbox row with `-15px` margins.
- `.col`, `.col--1` through `.col--12`: Column width spans.
- Responsive column classes: `.col--sm-*`, `.col--md-*`, `.col--lg-*`.

#### Hugo Partial
```go-html-template
{{ partial "container.html" (dict "content" "<h1>Section Title</h1>" "class" "my-section") }}
```

#### Markdown Shortcodes
```markdown
{{< row >}}
  {{< col md="6" >}}Column 1{{< /col >}}
  {{< col md="6" >}}Column 2{{< /col >}}
{{< /row >}}

{{< grid spacing="2" >}}
  {{< grid-item xs="12" md="6" >}}Grid item 1{{< /grid-item >}}
  {{< grid-item xs="12" md="6" >}}Grid item 2{{< /grid-item >}}
{{< /grid >}}
```

---

### 6. Form Controls

All form controls inherit interface fonts and use semantic tokens:

- `.form-group`: Spacing wrapper with `var(--space-4)` bottom margin.
- `.form-label` / `label`: Semibold label in `--color-heading`.
- `.form-control` / `input`, `select`, `textarea`: Themed input fields with 3px visible focus ring (`--color-brand-strong`).
- `.form-status`, `.form-error`, `.form-help`: Semantic status text (`--color-error`, `--color-success`).
