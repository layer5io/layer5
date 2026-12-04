import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertFile, gatsbyRoute, migrate, renderReportMd, slugify } from '../migrate-mdx.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fx = path.join(here, 'fixtures/collections');
const learn = path.join(here, 'fixtures/content-learn');
const read = (p) => fs.readFileSync(path.join(fx, p), 'utf8');
const run = () => convertFile(read('blog/sample-post/index.mdx'), { file: 'blog/sample-post/index.mdx', rel: 'sample-post/index.mdx' });
const tmp = (p = 'l5-') => fs.mkdtempSync(path.join(os.tmpdir(), p));
const fmOf = (out) => out.split('\n---\n')[0];
let full; // one migrate() over all fixtures, shared by the filesystem tests
const migrated = () => {
  if (!full) { const dest = tmp(); full = { dest, report: migrate({ src: [fx, learn], dest, assetsDest: path.join(dest, '_assets') }) }; }
  return full;
};
const out = (p) => fs.readFileSync(path.join(migrated().dest, p), 'utf8');

/* ---------------------------------------------------------------- URLs (gatsby-node.js port) */
test('slugify matches src/utils/slugify.js on punctuation', () => {
  assert.equal(slugify("What's New: Meshery v0.7 — Faster & Friendlier!"), 'whats-new-meshery-v07-faster-friendlier');
  assert.equal(slugify('  Meshery & Kanvas  '), 'meshery-kanvas');
  assert.equal(slugify('snake_case stays'), 'snake_case-stays');
  assert.equal(slugify(2020), '2020');
});

test('blog: /blog/<category>/<title>/ with a trailing slash; unpublished → draft', () => {
  const fm = 'title: "What\'s New: Meshery v0.7 — Faster & Friendlier!"\ncategory: "Meshery & Kanvas"\npublished: true';
  assert.equal(gatsbyRoute('blog', 'x/index.mdx', fm).url, '/blog/meshery-kanvas/whats-new-meshery-v07-faster-friendlier/');
  const draft = gatsbyRoute('blog', 'x/index.mdx', 'title: Draft\ncategory: Community\npublished: false');
  assert.equal(draft.url, null);
  assert.equal(draft.reason, 'unpublished');
  assert.match(out('blog/draft-post/index.md'), /^draft: true$/m);
  assert.doesNotMatch(out('blog/draft-post/index.md'), /^(url|published):/m);
});

test('permalink: overrides the collection rule (integrations keep the meshery prefix)', () => {
  const fm = 'title: Fluentd Integration\npermalink: fluentd\npublished: TRUE';
  assert.equal(gatsbyRoute('integrations', 'fluent-d/index.mdx', fm).url, '/cloud-native-management/meshery/integrations/fluentd/');
  assert.equal(gatsbyRoute('members', 'y/index.mdx', 'name: Yash\npermalink: yash-sharma-2\npublished: true').url, '/members/yash-sharma-2/');
  assert.equal(gatsbyRoute('programs', 'layer5/index.mdx', 'title: Layer5\npermalink: "../careers/internships/"\npublished: true').url, '/careers/internships/');
});

test('collection rules: news, events, handbook, learn collections, default', () => {
  assert.equal(gatsbyRoute('news', 'a/index.mdx', 'title: Big News!\npublished: true').url, '/company/news/big-news/');
  assert.equal(gatsbyRoute('events', 'a/index.mdx', 'title: KubeCon EU\npublished: true').url, '/community/events/kubecon-eu/');
  assert.equal(gatsbyRoute('handbook', 'a/index.mdx', 'title: Code of Conduct').url, '/community/handbook/code-of-conduct/');
  assert.equal(gatsbyRoute('kanvas-labs', 'a/index.mdx', 'title: Lab One').url, '/learn/kanvas-labs/lab-one/');
  assert.equal(gatsbyRoute('careers', 'a/index.mdx', 'title: UI Engineer\npublished: true').url, '/careers/ui-engineer/');
  const uc = gatsbyRoute('use-cases', 'a/index.mdx', 'title: Whiteboarding');
  assert.equal(uc.url, null);
  assert.equal(uc.reason, 'no-page');
  assert.match(out('use-cases/whiteboarding/index.md'), /^build:\n {2}render: never$/m);
});

test('members: published + name; executive_bio adds a /bio page', () => {
  const r = gatsbyRoute('members', 'jane doe/index.mdx', 'name: Jane Q. Doe\npublished: true\nexecutive_bio: true');
  assert.equal(r.url, '/community/members/jane-q-doe/');
  assert.deepEqual(r.derived, [{ url: '/community/members/jane-q-doe/bio/', kind: 'executive-bio' }]);
  assert.equal(gatsbyRoute('members', 'x/index.mdx', 'name: X\npublished: # [true | false]').reason, 'unpublished');
  const bio = out('members/executive-bios/jane doe.md');
  assert.match(bio, /^url: \/community\/members\/jane-q-doe\/bio\/$/m);
  assert.match(bio, /^layout: executive-bio$/m);
});

test('sistent: index → component URL, code/guidance → sub-pages', () => {
  assert.equal(gatsbyRoute('sistent', 'components/button/index.mdx', 'title: B').url, '/projects/sistent/components/button/');
  const code = gatsbyRoute('sistent', 'components/button/code.mdx', 'title: B');
  assert.equal(code.url, '/projects/sistent/components/button/code/');
  assert.deepEqual(code.fields, { componentName: 'button', pageType: 'code' });
  assert.equal(gatsbyRoute('sistent', 'components/button/guidance.mdx', '').url, '/projects/sistent/components/button/guidance/');
});

test('content-learn: createFilePath URLs and the learnpath/course/section/chapter fields', () => {
  assert.equal(gatsbyRoute('content-learn', 'lp/index.mdx', '').url, '/learn/learning-paths/lp/');
  assert.deepEqual(gatsbyRoute('content-learn', 'lp/course/index.mdx', '').fields, { learnpath: 'lp', course: 'course', pageType: 'course' });
  const ch = gatsbyRoute('content-learn', 'lp/course/sec/mutual-tls.mdx', '');
  assert.equal(ch.url, '/learn/learning-paths/lp/course/sec/mutual-tls/');
  assert.deepEqual(ch.fields, { learnpath: 'lp', course: 'course', section: 'sec', chapter: 'mutual-tls', pageType: 'chapter' });
  const page = out('learn/learning-paths/lp/course/sec/mutual-tls/index.md');
  assert.match(page, /^title: "Mutual TLS"$/m);
  assert.match(page, /<img src="mtls\.webp" \/>/);
  assert.ok(fs.existsSync(path.join(migrated().dest, 'learn/learning-paths/lp/course/sec/mutual-tls/mtls.webp')));
});

test('duplicate URLs are reported and nothing is written', () => {
  const src = tmp('l5-dup-');
  for (const d of ['a', 'b']) {
    fs.mkdirSync(path.join(src, 'blog', d), { recursive: true });
    fs.writeFileSync(path.join(src, 'blog', d, 'index.mdx'), '---\ntitle: Same Title\ncategory: Same\npublished: true\n---\nBody\n');
  }
  const dest = tmp('l5-dup-out-');
  const r = migrate({ src, dest });
  assert.equal(r.duplicates.length, 1);
  assert.equal(r.duplicates[0].url, '/blog/same/same-title/');
  assert.deepEqual(fs.readdirSync(dest), []);
});

/* ---------------------------------------------------------------- bundles */
test('index.mdx + code.mdx → branch bundle (_index.md) with sibling pages', () => {
  const { dest } = migrated();
  for (const f of ['_index.md', 'code.md', 'guidance.md']) assert.ok(fs.existsSync(path.join(dest, 'sistent/components/button', f)), f);
  assert.ok(!fs.existsSync(path.join(dest, 'sistent/components/button/index.md')));
});

test('nested sub-folders: learning path and course become branch bundles, chapters stay below', () => {
  const { dest } = migrated();
  assert.ok(fs.existsSync(path.join(dest, 'learn/learning-paths/lp/_index.md')));
  assert.ok(fs.existsSync(path.join(dest, 'learn/learning-paths/lp/course/_index.md')));
  assert.match(out('learn/learning-paths/lp/_index.md'), /^cardImage: 'hero\.svg'$/m); // out-of-bundle image copied in
  assert.ok(fs.existsSync(path.join(dest, 'learn/learning-paths/lp/hero.svg')));
});

test('folders with spaces keep their name; leaf bundles copy their images', () => {
  const { dest } = migrated();
  assert.match(out('members/jane doe/index.md'), /^image_path: jane\.webp$/m);
  assert.ok(fs.existsSync(path.join(dest, 'members/jane doe/jane.webp')));
  assert.ok(fs.existsSync(path.join(dest, 'integrations/fluent-d/icons/color/fluentd.svg')));
});

test('several documents in one folder with images → one bundle each', () => {
  const { dest } = migrated();
  for (const n of ['keynote', 'lightning-talk']) {
    assert.ok(fs.existsSync(path.join(dest, `events/2022/dockercon/${n}/stage.png`)), n);
    assert.match(out(`events/2022/dockercon/${n}/index.md`), /!\[stage\]\(stage\.png\)/);
  }
});

test('out-of-bundle front-matter images are copied into the bundle (P1-10)', () => {
  const fm = fmOf(out('blog/whats-new/index.md'));
  assert.match(fm, /^thumbnail: thumb\.png$/m);
  assert.match(fm, /^darkthumbnail: dark\.png$/m);
  assert.ok(fs.existsSync(path.join(migrated().dest, 'blog/whats-new/thumb.png')));
});

test('report: documents in = pages out per collection', () => {
  const { report } = migrated();
  for (const [k, c] of Object.entries(report.byCollection)) assert.equal(c.documents, c.written, k);
  assert.equal(report.files, 15);
  assert.equal(report.byCollection['content-learn'].documents, 3);
  assert.equal(report.duplicates.length, 0);
  const md = renderReportMd(report);
  assert.match(md, /\| content-learn \| 3 \| 3 \|/);
  assert.match(md, /### Phase 3 · Blog\n\n- `blog\/sample-post\/index\.mdx`: unknown components: FancyThing/);
});

/* ---------------------------------------------------------------- body */
const whatsNew = () => out('blog/whats-new/index.md');

test('<Link> → Markdown link, or <a href> inside raw HTML blocks', () => {
  assert.match(whatsNew(), /Read the \[Meshery overview\]\(\/cloud-native-management\/meshery\) first\./);
  assert.match(whatsNew(), /See <a href="\/blog">the blog<\/a> and more\./); // {" "} → space
});

test('layout wrappers are unwrapped, imports removed, `type` renamed', () => {
  assert.doesNotMatch(whatsNew(), /BlogWrapper|^import /m);
  assert.match(fmOf(whatsNew()), /^content_type: Blog$/m);
});

test('Blockquote / BlockquoteAlt / InlineQuotes / Callout → shortcodes', () => {
  const o = whatsNew();
  assert.match(o, /\{\{< blockquote quote=`She said "ship it"` person="Lee" title="Founder" \/>\}\}/);
  assert.match(o, /\{\{< blockquote variant="alt" quote="Alt quote" person="Ann" \/>\}\}/);
  assert.match(o, /\{\{< blockquote variant="inline" quote="Inline" person="Bo" image="thumb\.png" \/>\}\}/);
  assert.match(o, /\{\{< callout type="tip" title="Heads up" >\}\}\nRun \*\*this\*\* first\.\n\{\{< \/callout >\}\}/);
});

test('<Code> → fenced block in the list item, outside the HTML block', () => {
  assert.match(whatsNew(), /<div class="codes">\n\n {4}```bash\n {4}echo `date`\n {4}kubectl get pods\n {4}```\n\n {2}<\/div>/);
});

test('HTML tags: className → class, style object → CSS, imported image → bundle path', () => {
  assert.match(whatsNew(), /<img src="diagram\.png" class="wide" style="max-width: 100%; margin-top: 8px" alt="Diagram" \/>/);
});

test('MDX indentation never becomes an indented code block', () => {
  const { output } = convertFile('---\ntitle: T\n---\n<div>\n\n      Deep text\n\n</div>\n', {});
  assert.match(output, /\n\nDeep text\n\n/);
});

test('Button children and aliases become shortcode params; $-props lose the $', () => {
  const { output } = run();
  assert.match(output, /\{\{< button url="\/join" primary="true" text="Join Us" >\}\}/);
  assert.match(output, /\{\{< button url="\/docs" text="Read docs" >\}\}/);
  const b = convertFile('---\ntitle: T\n---\n<Button $secondary title="Register" $url="https://x.io" $external={ true } />\n', {}).output;
  assert.match(b, /\{\{< button secondary="true" title="Register" url="https:\/\/x\.io" external="true" >\}\}/);
});

test('CTA attrs: snake_case, expression literals, quotes escaped, className dropped', () => {
  const { output } = run();
  assert.match(output, /\{\{< cta-fullwidth title=`Say "hi"` description="Short pitch" button_text="Go" button_url="https:\/\/layer5.io" >\}\}/);
  assert.doesNotMatch(output, /className/);
});

test('Terminal: code attr and children both produce paired shortcode', () => {
  const { output } = run();
  assert.match(output, /\{\{< terminal >\}\}\nmesheryctl system start\n\{\{< \/terminal >\}\}/);
  assert.match(output, /\{\{< terminal >\}\}\nbrew install mesheryctl\n\{\{< \/terminal >\}\}/);
});

test('nested Accordion/AccordionItem convert recursively', () => {
  assert.match(run().output, /\{\{< accordion >\}\}[\s\S]*\{\{< accordion-item title="Q1" >\}\}\nAnswer \*\*one\*\*\n\{\{< \/accordion-item >\}\}[\s\S]*\{\{< \/accordion >\}\}/);
});

test('code fences and inline code are untouched', () => {
  const { output } = run();
  assert.match(output, /```jsx\n<Button url="\/inside-fence">Untouched<\/Button>\n```/);
  assert.match(output, /`<Button>`/);
});

test('a wrapper that spans a code fence still unwraps', () => {
  const { output, stats } = convertFile('---\ntitle: T\n---\n<BlogWrapper>\n\n```sh\necho hi\n```\n\n</BlogWrapper>\n', { file: 'blog/x/index.mdx' });
  assert.equal(stats.warnings.length, 0);
  assert.match(output, /---\n\n```sh\necho hi\n```\n$/);
});

test('Sistent: components are not mapped (live MUI demos, P4-08)', () => {
  const { output, stats } = convertFile('---\ntitle: T\n---\n<Button variant="contained">Go</Button>\n', { file: 'sistent/components/button/code.mdx', rel: 'components/button/code.mdx' });
  assert.match(output, /<!-- TODO\(mdx\): unconverted component <Button> -->/);
  assert.deepEqual(stats.unknown, { Button: 1 });
});

test('unknown components are flagged, not dropped', () => {
  const { output, stats } = run();
  assert.match(output, /<!-- TODO\(mdx\): unconverted component <FancyThing> -->/);
  assert.match(output, /<FancyThing foo="bar" \/>/);
  assert.deepEqual(stats.unknown, { FancyThing: 1 });
});

test('MDX comments become HTML comments; front matter: aliases, thumbnail, url, no published', () => {
  const { output } = run();
  assert.match(output, /<!-- an MDX comment -->/);
  const fm = fmOf(output);
  assert.match(fm, /aliases:\n {2}- \/blog\/old-sample\//);
  assert.doesNotMatch(fm, /redirect_from|published|slug:/);
  assert.match(fm, /thumbnail: cover\.png/);
  assert.match(fm, /^url: \/blog\/community\/sample-post\/$/m);
});

test('hand-ported export files: export removed, shortcode inserted', () => {
  const src = '---\ntitle: FAQs\n---\nimport X from "./faq-wrapper";\n\nexport const faqData = [\n  { question: "Q?", answer: (<p>A</p>) },\n];\n\n<h2>FAQs</h2>\n\n<HandbookFaqAccordion faqData={faqData} />\n';
  const { output, stats } = convertFile(src, { file: 'handbook/faq/index.mdx', rel: 'faq/index.mdx' });
  assert.deepEqual(stats.warnings, []);
  assert.match(output, /<h2>FAQs<\/h2>\n\n\{\{< handbook-faq >\}\}\n$/);
  assert.doesNotMatch(output, /export|faqData/);
});

test('hand-ported recognition tables become one recognition-badges shortcode per group', () => {
  const table = (h, g) => `  <h4>${h}</h4>\n  <table style={table}>\n    <tbody>\n      {${g}.map((b, i) => (\n        <BadgeRow key={b.key} />\n      ))}\n    </tbody>\n  </table>\n`;
  const src = '---\ntitle: Recognition\n---\nimport BadgeRow from "./BadgeRow";\n\nexport const tableWrap = { overflowX: "auto" };\n\n'
    + '<a id="Badges"><h3 style={recognitionsstyle}>Badges</h3></a>\n\n<div style={tableWrap}>\n'
    + table('Activity Badges', 'activity') + '\n' + table('Project Badges', 'projects') + '\n' + table('Special Recognition Badges', 'specials') + '</div>\n';
  const { output, stats } = convertFile(src, { file: 'handbook/recognition/index.mdx', rel: 'recognition/index.mdx' });
  assert.deepEqual(stats.warnings, []);
  assert.match(output, /<h3>Badges<\/h3>/);
  assert.match(output, /#### Activity Badges\n\n\{\{< recognition-badges group="activity" >\}\}\n\n#### Project Badges\n\n\{\{< recognition-badges group="project" >\}\}\n\n#### Special Recognition Badges\n\n\{\{< recognition-badges group="special-recognition" >\}\}\n$/);
  assert.doesNotMatch(output, /BadgeRow|tableWrap/);
});

/* ---------------------------------------------------------------- idempotency */
test('conversion is idempotent (running on output changes nothing)', () => {
  for (const f of ['blog/sample-post/index.mdx', 'blog/whats-new/index.mdx']) {
    const opts = { file: f, rel: f.slice(5) };
    const once = convertFile(read(f), opts).output;
    assert.equal(convertFile(once, opts).output, once, f);
  }
});

test('two runs give byte-identical trees; a dry run writes nothing', () => {
  const a = tmp(), b = tmp();
  migrate({ src: [fx, learn], dest: a, assetsDest: path.join(a, '_assets') });
  migrate({ src: [fx, learn], dest: b, assetsDest: path.join(b, '_assets') });
  const files = (d) => { const o = {}; const w = (p) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) w(f); else o[path.relative(d, f)] = fs.readFileSync(f, 'utf8'); } }; w(d); return o; };
  assert.deepEqual(files(a), files(b));
  const dry = tmp('l5-dry-');
  migrate({ src: [fx, learn], dest: dry, dryRun: true });
  assert.deepEqual(fs.readdirSync(dry), []);
});

test('--only limits the run to the named collections', () => {
  const dest = tmp();
  const r = migrate({ src: fx, dest, only: ['members'] });
  assert.deepEqual(Object.keys(r.byCollection), ['members']);
  assert.deepEqual(fs.readdirSync(dest), ['members']);
});
