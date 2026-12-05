/* The one script every page loads (P4-00): partials/scripts.html bundles this entry with js.Build. Keep it at
   ≤ 5 KB gzip (scripts/js-budget.mjs checks it in CI). Anything heavier or page-specific is an island:
   assets/js/islands/<name>.js, declared with partials/island.html. */
import './cookie-consent.mjs';
import './main.js';
import './account.js';
import './content.js';
