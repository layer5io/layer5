import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  CONSENT_KEY,
  canLoadGtm,
  normalizeConsent,
} from '../../assets/js/cookie-consent.mjs';

test('uses the same localStorage key as Gatsby', () => {
  assert.equal(CONSENT_KEY, 'cookie_consent');
});

test('accepts only Gatsby-compatible consent values', () => {
  assert.equal(normalizeConsent('accepted'), 'accepted');
  assert.equal(normalizeConsent('declined'), 'declined');
  assert.equal(normalizeConsent('customized'), null);
  assert.equal(normalizeConsent('{broken'), null);
  assert.equal(normalizeConsent(null), null);
});

test('requires production, a valid site parameter, and analytics consent before loading GTM', () => {
  assert.equal(canLoadGtm({ isProduction: true, gtmId: 'GTM-PS26QB9', consent: 'accepted' }), true);
  assert.equal(canLoadGtm({ isProduction: false, gtmId: 'GTM-PS26QB9', consent: 'accepted' }), false);
  assert.equal(canLoadGtm({ isProduction: true, gtmId: '', consent: 'accepted' }), false);
  assert.equal(canLoadGtm({ isProduction: true, gtmId: 'G-INVALID', consent: 'accepted' }), false);
  assert.equal(canLoadGtm({ isProduction: true, gtmId: 'GTM-PS26QB9', consent: 'declined' }), false);
});

test('template exposes the footer hook and guards the GTM parameter with hugo.IsProduction', () => {
  const partial = readFileSync(new URL('../../layouts/partials/cookie-consent.html', import.meta.url), 'utf8');
  const script = readFileSync(new URL('../../assets/js/cookie-consent.mjs', import.meta.url), 'utf8');

  assert.match(partial, /hugo\.IsProduction/);
  assert.match(partial, /site\.Params\.analytics\.gtmId/);
  // Policy links are base-relative (functions/href.html), so they stay on the local server or PR preview.
  assert.match(partial, /partial "functions\/href\.html" "\/company\/legal\/cookie-notice\/"/);
  assert.match(partial, /partial "functions\/href\.html" "\/company\/legal\/privacy\/"/);
  assert.match(partial, /partial "functions\/href\.html" "\/company\/legal\/"/);
  assert.match(script, /\[data-cookie-settings\]/);
  assert.match(script, /open-cookie-settings/);
  assert.match(script, /window\.openCookieSettings/);
  assert.doesNotMatch(partial, /<dialog/);
  assert.doesNotMatch(script, /layer5_cookie_preferences/);
  assert.match(script, /window\.layer5CookieConsent/);
});
