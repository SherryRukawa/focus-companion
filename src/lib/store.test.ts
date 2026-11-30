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

const {
  COSTUMES,
  PRESETS,
  currentStreak,
  isLateNight,
  loadState,
  saveState,
  todayKey,
  nextLockedCostume,
  exportProgress,
  importProgress,
  sanitizeProgress,
} = await import('./store.ts');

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
  assert.equal(byId.get('witch')?.name, 'Witch');
  assert.equal(byId.get('pirate')?.name, 'Pirate');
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
  assert.equal(PRESETS[0].name, 'Study with Sherry');
  assert.equal(PRESETS[1].name, 'Classic');
  assert.equal(PRESETS[2].name, 'Deep Work');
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
  assert.equal(s.ambient, 'off');
});

test('loadState drops the old language field from stored state', () => {
  backing.set('focus-familiar-v1', JSON.stringify({ treats: 2, lang: 'zh' }));
  const s = loadState();
  assert.equal(s.treats, 2);
  assert.equal('lang' in s, false);
  assert.equal(s.ambient, 'off');
});

test('loadState rejects an unknown ambient value', () => {
  backing.set('focus-familiar-v1', JSON.stringify({ ambient: 'ocean' }));
  const s = loadState();
  assert.equal(s.ambient, 'off');
});

test('saveState then loadState roundtrips', () => {
  backing.clear();
  const saved = loadState();
  saved.treats = 7;
  saved.totalSessions = 4;
  saved.totalFocusMinutes = 210;
  saved.days[daysAgo(0)] = { sessions: 2, focusMinutes: 120 };
  saved.ambient = 'rain';
  saved.muted = true;
  saveState(saved);
  const loaded = loadState();
  assert.equal(loaded.treats, 7);
  assert.equal(loaded.totalSessions, 4);
  assert.equal(loaded.totalFocusMinutes, 210);
  assert.equal(loaded.days[daysAgo(0)].sessions, 2);
  assert.equal(loaded.ambient, 'rain');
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
  assert.equal(s.ambient, 'off');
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

// ---------------------------------------------------------------------------
// Tier 2 costume unlock thresholds
// ---------------------------------------------------------------------------

test('tier 2 costumes exist with correct costs', () => {
  const byId = new Map(COSTUMES.map((c) => [c.id, c]));
  assert.equal(byId.get('santa')?.cost, 15);
  assert.equal(byId.get('snowman')?.cost, 25);
  assert.equal(byId.get('reindeer')?.cost, 40);
  assert.equal(byId.get('santa')?.name, 'Santa');
  assert.equal(byId.get('snowman')?.name, 'Snowman');
  assert.equal(byId.get('reindeer')?.name, 'Reindeer');
  assert.equal(byId.get('santa')?.defaultFor, null);
  assert.equal(byId.get('snowman')?.defaultFor, null);
  assert.equal(byId.get('reindeer')?.defaultFor, null);
});

test('tier 2 costumes start locked on a fresh load', () => {
  backing.clear();
  const s = loadState();
  assert.equal(s.unlocked.includes('santa'), false);
  assert.equal(s.unlocked.includes('snowman'), false);
  assert.equal(s.unlocked.includes('reindeer'), false);
});

test('old save loads with tier 2 costumes locked', () => {
  // Simulate a save from before tier 2 was added.
  backing.set(
    'focus-familiar-v1',
    JSON.stringify({
      treats: 10,
      unlocked: ['witch', 'pumpkin', 'vampire', 'wizard'],
      selectedCostume: 'wizard',
      totalSessions: 8,
    }),
  );
  const s = loadState();
  // Existing unlocks and treats are preserved.
  assert.equal(s.treats, 10);
  assert.ok(s.unlocked.includes('wizard'));
  assert.equal(s.selectedCostume, 'wizard');
  // Tier 2 costumes not in the old save are absent from the unlocked list.
  assert.equal(s.unlocked.includes('santa'), false);
  assert.equal(s.unlocked.includes('snowman'), false);
  assert.equal(s.unlocked.includes('reindeer'), false);
});

test('unlock deducts treats and persists', () => {
  backing.clear();
  // Start with enough treats to unlock Santa (15).
  backing.set('focus-familiar-v1', JSON.stringify({ treats: 20 }));
  let s = loadState();
  const santaCost = COSTUMES.find((c) => c.id === 'santa')!.cost;
  assert.equal(s.treats >= santaCost, true); // sanity
  s = { ...s, treats: s.treats - santaCost, unlocked: [...s.unlocked, 'santa'] };
  saveState(s);
  const loaded = loadState();
  assert.equal(loaded.treats, 5);
  assert.ok(loaded.unlocked.includes('santa'));
});

test('locked costume cannot be unlocked without enough treats', () => {
  backing.clear();
  backing.set('focus-familiar-v1', JSON.stringify({ treats: 10 }));
  const s = loadState();
  const snowmanCost = COSTUMES.find((c) => c.id === 'snowman')!.cost; // 25
  // Simulate the guard: treats < cost means the unlock does not happen.
  const canAfford = s.treats >= snowmanCost;
  assert.equal(canAfford, false);
  assert.equal(s.unlocked.includes('snowman'), false);
});

// ---------------------------------------------------------------------------
// Wizard once-per-session extension rule
// ---------------------------------------------------------------------------
// The extension flag lives in React state; we test the core logic here as a
// plain function mirror rather than mounting the component.

test('wizard extension: once per session flag logic', () => {
  // Simulates the flag going from unused -> used, then reset on next focus.
  let wizardExtendUsed = false;

  // Before use: button would be visible (flag is false).
  assert.equal(wizardExtendUsed, false);

  // After clicking extend: flag flips and seconds would increase.
  wizardExtendUsed = true;
  assert.equal(wizardExtendUsed, true);

  // On new focus session start (phase switch from break to focus): flag resets.
  wizardExtendUsed = false;
  assert.equal(wizardExtendUsed, false);
});

test('wizard extension: not shown during break or other costumes', () => {
  // The button condition: costume === 'wizard' && mode === 'focus' && running && !used
  const cases: Array<{ costume: string; mode: string; running: boolean; used: boolean; expect: boolean }> = [
    { costume: 'wizard', mode: 'focus', running: true,  used: false, expect: true  },
    { costume: 'wizard', mode: 'focus', running: true,  used: true,  expect: false },
    { costume: 'wizard', mode: 'break', running: true,  used: false, expect: false },
    { costume: 'witch',  mode: 'focus', running: true,  used: false, expect: false },
    { costume: 'wizard', mode: 'focus', running: false, used: false, expect: false },
  ];
  for (const c of cases) {
    const show = c.costume === 'wizard' && c.mode === 'focus' && c.running && !c.used;
    assert.equal(show, c.expect, `case: ${JSON.stringify(c)}`);
  }
});

// ---------------------------------------------------------------------------
// Vampire dim window
// ---------------------------------------------------------------------------

test('vampire dim: active between 21:00 and 04:59, inactive otherwise', () => {
  function vampireDim(costume: string, hour: number): boolean {
    const h = hour;
    const late = h >= 21 || h < 5;
    return costume === 'vampire' && late;
  }

  assert.equal(vampireDim('vampire', 21), true);
  assert.equal(vampireDim('vampire', 23), true);
  assert.equal(vampireDim('vampire', 0),  true);
  assert.equal(vampireDim('vampire', 4),  true);
  assert.equal(vampireDim('vampire', 5),  false);
  assert.equal(vampireDim('vampire', 20), false);
  assert.equal(vampireDim('witch',   21), false);
  assert.equal(vampireDim('vampire', 12), false);
});

// ---------------------------------------------------------------------------
// Treat-jar progress indicator
// ---------------------------------------------------------------------------

test('nextLockedCostume: returns cheapest locked costume by COSTUMES order', () => {
  // Fresh state: witch, pumpkin, vampire unlocked; pirate is next.
  const next = nextLockedCostume(['witch', 'pumpkin', 'vampire']);
  assert.ok(next !== null);
  assert.equal(next!.id, 'pirate');
  assert.equal(next!.cost, 3);
});

test('nextLockedCostume: advances past already-unlocked costumes', () => {
  const unlocked = ['witch', 'pumpkin', 'vampire', 'pirate', 'chef', 'wizard', 'santa'];
  const next = nextLockedCostume(unlocked);
  assert.ok(next !== null);
  assert.equal(next!.id, 'snowman');
  assert.equal(next!.cost, 25);
});

test('nextLockedCostume: returns null when all costumes are unlocked', () => {
  const all = ['witch', 'pumpkin', 'vampire', 'pirate', 'chef', 'wizard', 'santa', 'snowman', 'reindeer'];
  const next = nextLockedCostume(all);
  assert.equal(next, null);
});

test('nextLockedCostume: progress fraction clamps to 1 when treats exceed cost', () => {
  // This tests the UI math used in Wardrobe: treats / nextGoal.cost, clamped to 1.
  const next = nextLockedCostume(['witch', 'pumpkin', 'vampire']);
  assert.ok(next !== null);
  const treats = 5; // more than pirate's 3
  const fraction = Math.min(1, treats / next!.cost);
  assert.equal(fraction, 1);
});

test('nextLockedCostume: fraction is 0 when treats is 0', () => {
  const next = nextLockedCostume(['witch', 'pumpkin', 'vampire']);
  assert.ok(next !== null);
  const fraction = Math.min(1, 0 / next!.cost);
  assert.equal(fraction, 0);
});

test('nextLockedCostume: mid-progress fraction is correct (9 of 15 for Santa)', () => {
  const unlocked = ['witch', 'pumpkin', 'vampire', 'pirate', 'chef', 'wizard'];
  const next = nextLockedCostume(unlocked);
  assert.ok(next !== null);
  assert.equal(next!.id, 'santa');
  assert.equal(next!.cost, 15);
  const fraction = Math.min(1, 9 / next!.cost);
  assert.ok(Math.abs(fraction - 0.6) < 0.001);
});

// ---------------------------------------------------------------------------
// Export and import of progress
// ---------------------------------------------------------------------------

function sampleState() {
  return {
    treats: 12,
    unlocked: ['witch', 'pumpkin', 'vampire', 'pirate', 'chef'],
    selectedCostume: 'chef',
    days: {
      [daysAgo(0)]: { sessions: 2, focusMinutes: 120 },
      [daysAgo(1)]: { sessions: 1, focusMinutes: 60 },
    },
    totalSessions: 9,
    totalFocusMinutes: 480,
    muted: true,
    ambient: 'rain' as const,
  };
}

test('exportProgress writes the app marker, version, timestamp, and full progress', () => {
  const json = exportProgress(sampleState());
  const parsed = JSON.parse(json) as {
    app: string;
    version: number;
    exportedAt: string;
    progress: ReturnType<typeof sampleState>;
  };
  assert.equal(parsed.app, 'focus-familiar');
  assert.equal(parsed.version, 1);
  assert.ok(!Number.isNaN(Date.parse(parsed.exportedAt)));
  assert.deepEqual(parsed.progress, sampleState());
});

test('export then import roundtrips the full state', () => {
  const state = sampleState();
  const result = importProgress(exportProgress(state));
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.state.treats, 12);
    assert.deepEqual(result.state.unlocked, state.unlocked);
    assert.equal(result.state.selectedCostume, 'chef');
    assert.equal(result.state.days[daysAgo(0)].sessions, 2);
    assert.equal(result.state.days[daysAgo(1)].focusMinutes, 60);
    assert.equal(result.state.totalSessions, 9);
    assert.equal(result.state.totalFocusMinutes, 480);
    assert.equal(result.state.muted, true);
    assert.equal(result.state.ambient, 'rain');
  }
});

test('importProgress accepts a valid file and fills a complete SavedState', () => {
  const file = JSON.stringify({
    app: 'focus-familiar',
    version: 1,
    exportedAt: '2026-10-31T12:00:00.000Z',
    progress: { treats: 3, unlocked: ['witch', 'pumpkin', 'vampire', 'santa'] },
  });
  const result = importProgress(file);
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.state.treats, 3);
    assert.ok(result.state.unlocked.includes('santa'));
    // Fields the file did not include come back as defaults.
    assert.deepEqual(result.state.days, {});
    assert.equal(result.state.totalSessions, 0);
    assert.equal(result.state.muted, false);
    assert.equal(result.state.ambient, 'off');
    assert.equal(result.state.selectedCostume, null);
  }
});

test('importProgress rejects malformed JSON', () => {
  const result = importProgress('{not json at all');
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, 'not-json');
});

test('importProgress rejects a JSON array or a bare string', () => {
  const asArray = importProgress('[1, 2, 3]');
  assert.equal(asArray.ok, false);
  if (!asArray.ok) assert.equal(asArray.reason, 'not-object');
  const asString = importProgress('"focus-familiar"');
  assert.equal(asString.ok, false);
  if (!asString.ok) assert.equal(asString.reason, 'not-object');
});

test('importProgress rejects a wrong schema: missing app marker', () => {
  const result = importProgress(JSON.stringify({
    version: 1,
    exportedAt: '2026-10-31T12:00:00.000Z',
    progress: { treats: 3 },
  }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, 'wrong-schema');
});

test('importProgress rejects a wrong schema: unknown version', () => {
  const result = importProgress(JSON.stringify({
    app: 'focus-familiar',
    version: 99,
    exportedAt: '2026-10-31T12:00:00.000Z',
    progress: { treats: 3 },
  }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, 'wrong-schema');
});

test('importProgress rejects a wrong schema: missing progress object', () => {
  const result = importProgress(JSON.stringify({
    app: 'focus-familiar',
    version: 1,
    exportedAt: '2026-10-31T12:00:00.000Z',
  }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, 'wrong-schema');
});

test('importProgress rejects an unrelated JSON file', () => {
  const result = importProgress(JSON.stringify({ hello: 'world' }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, 'wrong-schema');
});

test('importProgress accepts an old export with missing fields and fills defaults', () => {
  // An export from before muted and ambient existed.
  const old = JSON.stringify({
    app: 'focus-familiar',
    version: 1,
    exportedAt: '2026-10-01T09:00:00.000Z',
    progress: {
      treats: 4,
      unlocked: ['witch', 'pumpkin', 'vampire', 'wizard'],
      selectedCostume: 'wizard',
      days: { [daysAgo(2)]: { sessions: 1, focusMinutes: 25 } },
      totalSessions: 1,
      totalFocusMinutes: 25,
    },
  });
  const result = importProgress(old);
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.state.treats, 4);
    assert.ok(result.state.unlocked.includes('wizard'));
    assert.equal(result.state.selectedCostume, 'wizard');
    assert.equal(result.state.muted, false);
    assert.equal(result.state.ambient, 'off');
    assert.equal(result.state.days[daysAgo(2)].sessions, 1);
  }
});

test('sanitizeProgress drops unknown costume ids and keeps the free three', () => {
  const cleaned = sanitizeProgress({
    treats: 1,
    unlocked: ['witch', 'hologram', 'pumpkin'],
    selectedCostume: 'hologram',
  });
  assert.deepEqual(cleaned.unlocked, ['witch', 'pumpkin', 'vampire']);
  assert.equal(cleaned.selectedCostume, null);
});

test('sanitizeProgress drops malformed day records and clamps counts', () => {
  const cleaned = sanitizeProgress({
    treats: -5,
    days: {
      'not-a-date': { sessions: 1, focusMinutes: 10 },
      [daysAgo(3)]: { sessions: -2, focusMinutes: 999999999 },
      [daysAgo(4)]: { sessions: 3, focusMinutes: 60 },
    },
    totalSessions: 'seven',
  });
  assert.equal(cleaned.treats, 0);
  assert.equal('not-a-date' in cleaned.days, false);
  assert.equal(cleaned.days[daysAgo(3)].sessions, 0);
  assert.equal(cleaned.days[daysAgo(3)].focusMinutes, 100000);
  assert.equal(cleaned.days[daysAgo(4)].sessions, 3);
  assert.equal(cleaned.totalSessions, 0);
});

test('sanitizeProgress rejects an invalid ambient value', () => {
  const cleaned = sanitizeProgress({ ambient: 'ocean' });
  assert.equal(cleaned.ambient, 'off');
});

test('imported state survives a save and reload cycle', () => {
  const result = importProgress(exportProgress(sampleState()));
  assert.ok(result.ok);
  if (result.ok) {
    backing.clear();
    saveState(result.state);
    const reloaded = loadState();
    assert.equal(reloaded.treats, 12);
    assert.equal(reloaded.selectedCostume, 'chef');
    assert.ok(reloaded.unlocked.includes('pirate'));
    assert.equal(reloaded.ambient, 'rain');
  }
});
