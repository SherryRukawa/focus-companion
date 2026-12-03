// Footer link tests for Focus Familiar.
// Run with: npm test (node:test, no extra dependencies).
// The footer lives in App.tsx, so these tests check both the shared
// constants and the rendered anchor markup in the source.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MAKER_CHANNEL_URL, STRINGS } from './i18n.ts';


const appSource = readFileSync(
  fileURLToPath(new URL('../App.tsx', import.meta.url)),
  'utf8',
);

test('the maker channel URL is the YouTube channel', () => {
  assert.equal(
    MAKER_CHANNEL_URL,
    'https://www.youtube.com/channel/UCqvogfzWrrTyKkhNJf6AtPg/',
  );
});

test('the footer label exists in the string table', () => {
  assert.equal(STRINGS.studyWithSherry, 'Study with Sherry');
});

test('the footer contains a link to the channel with the correct URL', () => {
  assert.match(appSource, /<footer>[\s\S]*?href=\{MAKER_CHANNEL_URL\}/);
  assert.ok(appSource.includes(MAKER_CHANNEL_URL) || appSource.includes('MAKER_CHANNEL_URL'));
});

test('the footer link opens in a new tab with noopener noreferrer', () => {
  const footer = appSource.match(/<footer>[\s\S]*?<\/footer>/);
  assert.ok(footer, 'footer element found in App.tsx');
  assert.match(footer[0], /target="_blank"/);
  assert.match(footer[0], /rel="noopener noreferrer"/);
  assert.match(footer[0], />\s*\{t\('studyWithSherry'\)\}\s*</);
  assert.ok(footer[0].includes("t('madeBy')"));
});

test('the footer link has no Chinese characters', () => {
  const footer = appSource.match(/<footer>[\s\S]*?<\/footer>/);
  assert.ok(footer);
  assert.equal(footer[0].match(/[\u4e00-\u9fff]/), null);
});
