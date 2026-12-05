// Phase 5 accessibility gate: the pa11y-ci config (.pa11yci.cjs) keeps one URL per layout, at both widths, in both themes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const configPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.pa11yci.cjs');

function load(env) {
  const saved = { ...process.env };
  Object.assign(process.env, env);
  delete require.cache[require.resolve(configPath)];
  try {
    return require(configPath);
  } finally {
    process.env = saved;
  }
}

const layouts = [
  '/', '/blog/', '/blog/docker/docker-model-runner/', '/cloud-native-management/meshery/integrations/',
  '/community/members/aabid-sofi/', '/community/events/devconf-2022/', '/community/handbook/contribution/',
  '/projects/sistent/components/button/', '/pricing/', '/solutions/platform-engineering/', '/company/contact/',
];

test('pa11y config: axe runner, WCAG 2.1 AA, errors only', () => {
  const { defaults } = load({ PA11Y_BASE: 'http://127.0.0.1:1313', PA11Y_THEME: 'light' });
  assert.deepEqual(defaults.runners, ['axe']);
  assert.equal(defaults.standard, 'WCAG2AA');
  assert.equal(defaults.levelCapWhenNeedsReview, 'warning');
  assert.ok(!defaults.includeWarnings && !defaults.includeNotices);
  // Only the two color rules are off (live brand colors kept for parity); nothing else is ignored or hidden.
  assert.deepEqual(defaults.ignore, ['color-contrast', 'link-in-text-block']);
  assert.equal(defaults.hideElements, undefined);
});

test('pa11y config: every layout at 1280 and 375 px, unique result keys', () => {
  const { urls } = load({ PA11Y_BASE: 'http://127.0.0.1:1313/' });
  const keys = urls.map((u) => (typeof u === 'string' ? u : u.url));
  assert.equal(new Set(keys).size, keys.length, 'pa11y-ci keys results by URL');
  for (const p of layouts) {
    assert.ok(keys.includes(`http://127.0.0.1:1313${p}`), `${p} at 1280`);
    const narrow = urls.find((u) => u.url === `http://127.0.0.1:1313${p}?viewport=375`);
    assert.equal(narrow?.viewport?.width, 375, `${p} at 375`);
  }
});

test('pa11y config: the dark run forces prefers-color-scheme: dark, the light run does not', () => {
  const light = load({ PA11Y_THEME: 'light' }).defaults.chromeLaunchConfig.args;
  const dark = load({ PA11Y_THEME: 'dark' }).defaults.chromeLaunchConfig.args;
  assert.ok(!light.includes('--force-dark-mode'));
  assert.ok(dark.includes('--force-dark-mode'));
  assert.ok(dark.includes('--force-prefers-reduced-motion'));
});
