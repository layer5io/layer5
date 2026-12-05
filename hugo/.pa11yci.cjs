// pa11y-ci (axe runner) config: WCAG 2.1 AA, one URL per layout (Phase 5 accessibility audit).
//
//   PA11Y_BASE=http://localhost:1313 PA11Y_THEME=dark npx -y pa11y-ci@5.0.0 --config .pa11yci.cjs
//
// Only errors fail the run; with the axe runner an error is a "serious" or "critical" violation. Needs-review
// results are capped at warnings, so they are reported only with --include-warnings.
// Theme: the inline script in partials/head.html falls back to prefers-color-scheme when localStorage has no
// "theme", and every page opens in a fresh incognito context, so PA11Y_THEME=dark launches Chrome with
// --force-dark-mode (prefers-color-scheme: dark) and the pages render with data-theme="dark".
// Chrome: CHROME_PATH (the runner's google-chrome in CI), else the Chrome that puppeteer downloaded.
'use strict';

const base = (process.env.PA11Y_BASE || 'http://localhost:1313').replace(/\/$/, '');
const dark = process.env.PA11Y_THEME === 'dark';

const paths = [
  '/', // home
  '/blog/', // blog list
  '/blog/docker/docker-model-runner/', // blog post
  '/cloud-native-management/meshery/integrations/', // integration list
  '/cloud-native-management/meshery/integrations/appscode-container-engine/', // integration single
  '/community/members/aabid-sofi/', // member
  '/community/events/devconf-2022/', // event
  '/community/handbook/contribution/', // handbook page
  '/projects/sistent/components/button/', // Sistent component (React island)
  '/learn/learning-paths/mastering-meshery/introduction-to-meshery/meshery/meshery-concepts/', // learning-path chapter
  '/pricing/', // pricing
  '/solutions/platform-engineering/', // solution page
  '/company/contact/', // contact (form)
  '/community/calendar/', // calendar island
];

// Reduced motion: scroll reveals and carousels settle at once, so no text is measured mid-fade.
const args = ['--no-sandbox', '--disable-dev-shm-usage', '--force-prefers-reduced-motion'];
if (dark) args.push('--force-dark-mode');

// Color contrast is not gated (color-contrast, and link-in-text-block, which compares link and text colors): the site keeps layer5.io's exact brand colors (maintainer decision for visual parity),
// and Keppel #00b39f / #00d3a9 / saffron #ebc017 with white text are 1.8-2.6:1 on live too. Every other axe rule
// still fails the run at serious or critical. Track the brand-contrast fix as a design follow-up, not here.
const ignore = ['color-contrast', 'link-in-text-block'];

module.exports = {
  defaults: {
    ignore,
    runners: ['axe'],
    standard: 'WCAG2AA',
    levelCapWhenNeedsReview: 'warning',
    timeout: 60000,
    wait: 1000,
    viewport: { width: 1280, height: 900 },
    chromeLaunchConfig: {
      ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
      args,
    },
  },
  urls: paths.flatMap((p) => {
    return [
      { url: base + p },
      // 375 px: the mobile nav and stacked layouts. pa11y-ci keys results by URL, hence the (ignored) query string.
      { url: `${base}${p}?viewport=375`, viewport: { width: 375, height: 800, isMobile: true } },
    ];
  }),
};
