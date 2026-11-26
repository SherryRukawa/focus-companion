// Store logic tests for Focus Familiar.
// Run with: npm test  (node:test, no extra dependencies)
// The store module touches localStorage, which Node does not provide,
// so a small in-memory stand-in is installed on globalThis first.

import { test } from 'node:test';
import assert from 'node:assert/strict';

const backing = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => backing.get(key) ?? null,
  setItem: (key: string, value: string) => {
    backing.set(key, value);
  },
  removeItem: (key: string) => {
    backing.delete(key);
  },
  clear: () => {
    backing.clear();
  },
  key: (index: number) => [...backing.keys()][index] ?? null,
  get length() {
    return backing.size;
  },
} as Storage;

const { COSTUMES, PRESETS, currentStreak, isLateNight, loadState, saveState, todayKey } =
  await import('./store.ts');

function atHour(hour: number, minute = 0): Date {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return todayKey(d);
}

test('costumes: defaults are free, unlockables cost 3, 5, 8 treats', () => {
  const byId = new Map(COSTUMES.map((c) => [c.id, c]));
  assert.equal(byId.get('witch')?.cost, 0);
  assert.equal(byId.get('pumpkin')?.cost, 0);
  assert.equal(byId.get('vampire')?.cost, 0);
  assert.equal(byId.get('pirate')?.cost, 3);
  assert.equal(byId.get('chef')?.cost, 5);
  assert.equal(byId.get('wizard')?.cost, 8);
  assert.equal(byId.get('witch')?.defaultFor, 'focus');
  assert.equal(byId.get('pumpkin')?.defaultFor, 'break');
  assert.equal(byId.get('vampire')?.defaultFor, 'late-night');
});

test('presets: 60/10 first, then 25/5 and 50/10', () => {
  assert.deepEqual(
    PRESETS.map((p) => [p.focusMin, p.breakMin]),
    [
      [60, 10],
      [25, 5],
      [50, 10],
    ],
  );
  assert.equal(PRESETS[0].id, 'sherry-60-10');
});

test('todayKey uses the local date, not UTC', () => {
  // 23:30 local must stay on the local day even when UTC has rolled over.
  const late = atHour(23, 30);
  const expected = `${late.getFullYear()}-${String(late.getMonth() + 1).padStart(2, '0')}-${String(late.getDate()).padStart(2, '0')}`;
  assert.equal(todayKey(late), expected);
  assert.match(todayKey(), /^\d{4}-\d{2}-\d{2}$/);
});

test('isLateNight covers 9 PM to 5 AM', () => {
  assert.equal(isLateNight(atHour(21)), true);
  assert.equal(isLateNight(atHour(23, 59)), true);
  assert.equal(isLateNight(atHour(0)), true);
  assert.equal(isLateNight(atHour(4, 59)), true);
  assert.equal(isLateNight(atHour(5)), false);
  assert.equal(isLateNight(atHour(12)), false);
  assert.equal(isLateNight(atHour(20, 59)), false);
});

test('currentStreak counts consecutive days ending today', () => {
  const days = {
    [daysAgo(0)]: { sessions: 1, focusMinutes: 60 },
    [daysAgo(1)]: { sessions: 2, focusMinutes: 120 },
    [daysAgo(2)]: { sessions: 1, focusMinutes: 25 },
  };
  assert.equal(currentStreak(days), 3);
});

test('currentStreak counts from yesterday when today is empty', () => {
  const days = {
    [daysAgo(1)]: { sessions: 1, focusMinutes: 60 },
    [daysAgo(2)]: { sessions: 1, focusMinutes: 60 },
  };
  assert.equal(currentStreak(days), 2);
});

test('currentStreak stops at a gap and is zero with no sessions', () => {
  const days = {
    [daysAgo(0)]: { sessions: 1, focusMinutes: 60 },
    [daysAgo(2)]: { sessions: 1, focusMinutes: 60 },
  };
  assert.equal(currentStreak(days), 1);
  assert.equal(currentStreak({}), 0);
});

test('loadState returns defaults when storage is empty', () => {
  backing.clear();
  const s = loadState();
  assert.equal(s.treats, 0);
  assert.deepEqual(s.unlocked, ['witch', 'pumpkin', 'vampire']);
  assert.equal(s.selectedCostume, null);
  assert.equal(s.totalSessions, 0);
  assert.equal(s.muted, false);
  assert.equal(s.lang, 'en');
});

test('saveState then loadState roundtrips', () => {
  backing.clear();
  const saved = loadState();
  saved.treats = 7;
  saved.totalSessions = 4;
  saved.totalFocusMinutes = 210;
  saved.days[daysAgo(0)] = { sessions: 2, focusMinutes: 120 };
  saved.lang = 'zh';
  saved.muted = true;
  saveState(saved);
  const loaded = loadState();
  assert.equal(loaded.treats, 7);
  assert.equal(loaded.totalSessions, 4);
  assert.equal(loaded.totalFocusMinutes, 210);
  assert.equal(loaded.days[daysAgo(0)].sessions, 2);
  assert.equal(loaded.lang, 'zh');
  assert.equal(loaded.muted, true);
});

test('loadState falls back on corrupt stored JSON', () => {
  backing.set('focus-familiar-v1', '{not json');
  const s = loadState();
  assert.equal(s.treats, 0);
  assert.deepEqual(s.unlocked, ['witch', 'pumpkin', 'vampire']);
});

test('loadState merges partial saved data over defaults', () => {
  backing.set('focus-familiar-v1', JSON.stringify({ treats: 5 }));
  const s = loadState();
  assert.equal(s.treats, 5);
  assert.equal(s.lang, 'en');
  assert.equal(s.muted, false);
});

test('saveState does not throw when storage fails', () => {
  const original = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = () => {
    throw new Error('storage full');
  };
  try {
    assert.doesNotThrow(() => saveState(loadState()));
  } finally {
    globalThis.localStorage.setItem = original;
  }
});
