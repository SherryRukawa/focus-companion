// Share card tests: the card data shown for a progress state, the PNG
// file name, and the download helper (with a fake DOM).
// Run with: npm test (node:test, no extra dependencies)

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildCardData, cardLayout, pngFileName, saveBlobAsDownload, type DownloadDom } from './shareCard.ts';
import { todayKey } from './store.ts';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return todayKey(d);
}

function state(over: Partial<{
  treats: number;
  unlocked: string[];
  totalFocusMinutes: number;
  days: Record<string, { sessions: number; focusMinutes: number }>;
}>) {
  return {
    treats: 0,
    unlocked: ['witch', 'pumpkin', 'vampire'],
    selectedCostume: null,
    days: {},
    totalSessions: 0,
    totalFocusMinutes: 0,
    muted: false,
    ambient: 'off' as const,
    ...over,
  };
}

test('card data: mid progress points at the cheapest locked costume', () => {
  const days: Record<string, { sessions: number; focusMinutes: number }> = {
    [daysAgo(0)]: { sessions: 2, focusMinutes: 120 },
    [daysAgo(1)]: { sessions: 1, focusMinutes: 60 },
  };
  const data = buildCardData(
    state({ treats: 2, unlocked: ['witch', 'pumpkin', 'vampire', 'pirate'], totalFocusMinutes: 480, days }),
    'witch',
  );
  assert.equal(data.costumeId, 'witch');
  assert.equal(data.costumeName, 'Witch');
  assert.equal(data.date, todayKey());
  assert.equal(data.streak, 2);
  assert.equal(data.focusToday, 120);
  assert.equal(data.totalFocus, 480);
  assert.equal(data.treats, 2);
  // Pirate is unlocked, so the next goal is Chef at 5 treats.
  assert.equal(data.next?.name, 'Chef');
  assert.equal(data.next?.treatsHeld, 2);
  assert.equal(data.next?.treatsNeeded, 5);
  assert.equal(data.next?.progressPct, 40);
});

test('card data: fresh start aims at Pirate with zero progress', () => {
  const data = buildCardData(state({}), 'witch');
  assert.equal(data.streak, 0);
  assert.equal(data.focusToday, 0);
  assert.equal(data.totalFocus, 0);
  assert.equal(data.next?.name, 'Pirate');
  assert.equal(data.next?.treatsHeld, 0);
  assert.equal(data.next?.progressPct, 0);
});

test('card data: held treats are capped at the goal cost', () => {
  const data = buildCardData(state({ treats: 12 }), 'witch');
  assert.equal(data.next?.name, 'Pirate');
  assert.equal(data.next?.treatsHeld, 3);
  assert.equal(data.next?.progressPct, 100);
});

test('card data: every costume unlocked has no next goal', () => {
  const data = buildCardData(
    state({
      treats: 50,
      unlocked: [
        'witch', 'pumpkin', 'vampire', 'pirate', 'chef', 'wizard',
        'santa', 'snowman', 'reindeer',
      ],
    }),
    'wizard',
  );
  assert.equal(data.next, null);
  assert.equal(data.costumeName, 'Wizard');
});

test('card data: unknown costume falls back to Witch', () => {
  const data = buildCardData(state({}), 'nope');
  assert.equal(data.costumeId, 'witch');
  assert.equal(data.costumeName, 'Witch');
});

test('card data: streak counts today and consecutive days', () => {
  const days: Record<string, { sessions: number; focusMinutes: number }> = {
    [daysAgo(0)]: { sessions: 1, focusMinutes: 60 },
    [daysAgo(1)]: { sessions: 1, focusMinutes: 50 },
    [daysAgo(2)]: { sessions: 1, focusMinutes: 40 },
    [daysAgo(4)]: { sessions: 1, focusMinutes: 30 }, // gap on day 3
  };
  const data = buildCardData(state({ days }), 'pumpkin');
  assert.equal(data.streak, 3);
  assert.equal(data.focusToday, 60);
  assert.equal(data.costumeId, 'pumpkin');
});

test('layout: treats row, progress line, and bar never overlap', () => {
  const l = cardLayout();
  const treatsBaseline = l.rowBaselines[l.rowBaselines.length - 1];

  // Vertical bands each element occupies, measured generously from
  // the font sizes used in renderShareCard: the 42px serif number
  // reaches about 34px above its baseline, the 20px label about 18px
  // above, the 24px progress line about 24px above and 6px below.
  const treatsNumberTop = treatsBaseline - 34;
  const treatsNumberBottom = treatsBaseline;
  const labelBaseline = treatsBaseline - 2;
  const labelTop = labelBaseline - 18;
  const progressTop = l.progressLineY - 24;
  const progressBottom = l.progressLineY + 6; // descender room
  const barBottom = l.barY + 18;

  // The treats texts sit strictly above the progress line.
  assert.ok(
    treatsNumberBottom < progressTop,
    `treats number bottom ${treatsNumberBottom} must be above progress top ${progressTop}`,
  );
  assert.ok(
    labelBaseline < progressTop,
    `treats label baseline ${labelBaseline} must be above progress top ${progressTop}`,
  );
  // And they clear the stat row above them.
  const prevBaseline = l.rowBaselines[l.rowBaselines.length - 2];
  assert.ok(
    treatsNumberTop > prevBaseline,
    `treats number top ${treatsNumberTop} must clear the row above at ${prevBaseline}`,
  );
  assert.ok(
    labelTop > prevBaseline,
    `treats label top ${labelTop} must clear the row above at ${prevBaseline}`,
  );
  // The progress line sits strictly above the bar.
  assert.ok(
    progressBottom < l.barY,
    `progress line bottom ${progressBottom} must be above bar top ${l.barY}`,
  );
  // Everything fits inside the stat panel.
  assert.ok(barBottom < l.panelBottom, 'the progress bar must fit inside the panel');
  // The rows themselves are evenly spaced and never touch each other.
  for (let i = 1; i < l.rowBaselines.length; i++) {
    assert.ok(
      l.rowBaselines[i] - l.rowBaselines[i - 1] >= 68,
      'stat rows must stay at least 68px apart',
    );
  }
});

test('layout: separation holds for every treats value the card can show', () => {
  const l = cardLayout();
  const treatsBaseline = l.rowBaselines[l.rowBaselines.length - 1];
  const progressTop = l.progressLineY - 24;

  for (const treats of [0, 3, 9, 40]) {
    const data = buildCardData(state({ treats }), 'witch');
    assert.ok(data.next, `treats=${treats} should still have a next goal`);
    // The row text band only depends on the font, not the digits, so
    // the separation must hold for every value, including wide ones.
    assert.ok(
      treatsBaseline < progressTop,
      `treats row must clear the progress line at treats=${treats}`,
    );
    assert.ok(
      l.progressLineY + 6 < l.barY,
      `progress line must clear the bar at treats=${treats}`,
    );
  }
});

test('png file name uses the local date', () => {
  const d = new Date(2026, 9, 31, 14, 5); // local October 31, 2026
  assert.equal(pngFileName(d), 'focus-familiar-card-2026-10-31.png');
});

test('download helper: saves the blob under the file name and revokes the URL', () => {
  let clicked = 0;
  let removed = 0;
  let revoked: string | undefined;
  const anchor = {
    href: '',
    download: '',
    click: () => {
      clicked += 1;
    },
    remove: () => {
      removed += 1;
    },
  };
  const dom: DownloadDom = {
    makeAnchor: () => anchor,
    createObjectURL: () => 'blob:fake-url',
    revokeObjectURL: (url) => {
      revoked = url;
    },
  };
  const blob = new Blob(['png'], { type: 'image/png' });
  const name = saveBlobAsDownload(blob, 'focus-familiar-card-2026-10-31.png', dom);
  assert.equal(name, 'focus-familiar-card-2026-10-31.png');
  assert.equal(clicked, 1);
  assert.equal(anchor.href, 'blob:fake-url');
  assert.equal(anchor.download, 'focus-familiar-card-2026-10-31.png');
  // revokeObjectURL is deferred so the click can start first.
  assert.equal(revoked, undefined);
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      assert.equal(revoked, 'blob:fake-url');
      void removed;
      resolve();
    }, 4200);
  });
});
