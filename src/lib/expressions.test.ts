// Expression mapping tests for the ghost companion.
// Run with: npm test (node:test, no extra dependencies)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { GhostMood } from './expressions.ts';

const {
  eyesForMood,
  blushForMood,
  zForMood,
  eyesGlow,
  hatBounces,
  ghostWrapClass,
} = await import('./expressions.ts');

const MOODS: GhostMood[] = ['focus', 'break', 'done'];

test('eyes: each phase maps to its own expression', () => {
  assert.equal(eyesForMood('focus'), 'determined');
  assert.equal(eyesForMood('break'), 'sleepy');
  assert.equal(eyesForMood('done'), 'happy');
});

test('eyes: the mapping is total, every mood returns a style', () => {
  for (const mood of MOODS) {
    const style = eyesForMood(mood);
    assert.ok(style === 'determined' || style === 'sleepy' || style === 'happy');
  }
});

test('blush: only when a treat is earned', () => {
  assert.equal(blushForMood('focus'), false);
  assert.equal(blushForMood('break'), false);
  assert.equal(blushForMood('done'), true);
});

test('floating z: only during breaks', () => {
  assert.equal(zForMood('focus'), false);
  assert.equal(zForMood('break'), true);
  assert.equal(zForMood('done'), false);
});

test('vampire eyes glow only for the vampire costume late at night', () => {
  assert.equal(eyesGlow('vampire', true), true);
  assert.equal(eyesGlow('vampire', false), false);
  assert.equal(eyesGlow('witch', true), false);
  assert.equal(eyesGlow('wizard', true), false);
});

test('santa is the only costume whose hat bounces', () => {
  assert.equal(hatBounces('santa'), true);
  assert.equal(hatBounces('witch'), false);
  assert.equal(hatBounces('pumpkin'), false);
  assert.equal(hatBounces('vampire'), false);
  assert.equal(hatBounces('wizard'), false);
});

test('wrap class: animation moments add their classes', () => {
  const base = ghostWrapClass({ mood: 'focus', treatEarned: false, costumeUnlocked: false, reduceMotion: false });
  assert.equal(base, 'ghost-wrap ghost-focus');

  const treat = ghostWrapClass({ mood: 'done', treatEarned: true, costumeUnlocked: false, reduceMotion: false });
  assert.ok(treat.includes('celebrating'));
  assert.ok(treat.includes('ghost-done'));

  const unlocked = ghostWrapClass({ mood: 'focus', treatEarned: false, costumeUnlocked: true, reduceMotion: false });
  assert.ok(unlocked.includes('unlock-celebrating'));
  assert.ok(!unlocked.includes('celebrating unlock-celebrating'));
});

test('reduced motion: no animation classes, expression class kept', () => {
  const calm = ghostWrapClass({ mood: 'done', treatEarned: true, costumeUnlocked: true, reduceMotion: true });
  assert.equal(calm, 'ghost-wrap ghost-done');
  assert.ok(!calm.includes('celebrating'));
  assert.ok(!calm.includes('unlock-celebrating'));

  const calmBreak = ghostWrapClass({ mood: 'break', treatEarned: false, costumeUnlocked: false, reduceMotion: true });
  assert.equal(calmBreak, 'ghost-wrap ghost-break');
});
