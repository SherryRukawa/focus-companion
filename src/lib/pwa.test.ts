// Service worker registration tests for Focus Familiar.
// Run with: npm test (node:test, no extra dependencies)
// registerServiceWorker takes the container as an argument, so no
// browser globals are needed here, only small fakes.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerServiceWorker } from './pwa.ts';

test('returns unsupported when there is no service worker container', async () => {
  const result = await registerServiceWorker(undefined);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'unsupported');
  assert.ok(result.ok === false && result.message.length > 0);
});

test('returns unsupported when the container has no register function', async () => {
  const result = await registerServiceWorker({} as never);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'unsupported');
});

test('registers successfully and reports the scope', async () => {
  let calledWith: string | undefined;
  const container = {
    register: (scriptUrl: string) => {
      calledWith = scriptUrl;
      return Promise.resolve({ scope: 'https://example.com/' });
    },
  };
  const result = await registerServiceWorker(container);
  assert.equal(result.ok, true);
  assert.equal(calledWith, '/sw.js');
  if (result.ok) {
    assert.equal(result.scope, 'https://example.com/');
  }
});

test('returns error with the message when registration rejects', async () => {
  const container = {
    register: () => Promise.reject(new Error('registration failed')),
  };
  const result = await registerServiceWorker(container);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'error');
  if (!result.ok) {
    assert.equal(result.message, 'registration failed');
  }
});
