// Focus Familiar: local persistence, costumes, and session records.
// Everything lives in localStorage. No backend, no accounts, no sign-in.
// English only: the language toggle was removed at Sherry's request.

export type Mode = 'focus' | 'break';

export interface Costume {
  id: string;
  name: string;
  cost: number; // treats needed to unlock; 0 means unlocked by default
  defaultFor: Mode | 'late-night' | null;
}

export const COSTUMES: Costume[] = [
  { id: 'witch', name: 'Witch', cost: 0, defaultFor: 'focus' },
  { id: 'pumpkin', name: 'Pumpkin', cost: 0, defaultFor: 'break' },
  { id: 'vampire', name: 'Vampire', cost: 0, defaultFor: 'late-night' },
  { id: 'pirate', name: 'Pirate', cost: 3, defaultFor: null },
  { id: 'chef', name: 'Chef', cost: 5, defaultFor: null },
  { id: 'wizard', name: 'Wizard', cost: 8, defaultFor: null },
  { id: 'santa', name: 'Santa', cost: 15, defaultFor: null },
  { id: 'snowman', name: 'Snowman', cost: 25, defaultFor: null },
  { id: 'reindeer', name: 'Reindeer', cost: 40, defaultFor: null },
];

export interface Preset {
  id: string;
  name: string;
  focusMin: number;
  breakMin: number;
}

export const PRESETS: Preset[] = [
  { id: 'sherry-60-10', name: 'Study with Sherry', focusMin: 60, breakMin: 10 },
  { id: 'classic-25-5', name: 'Classic', focusMin: 25, breakMin: 5 },
  { id: 'deep-50-10', name: 'Deep Work', focusMin: 50, breakMin: 10 },
];

export type AmbientKind = 'off' | 'rain' | 'fireplace' | 'forest';

export interface DayRecord {
  sessions: number;
  focusMinutes: number;
}

export interface SavedState {
  treats: number;
  unlocked: string[];
  selectedCostume: string | null; // null means auto by mode
  days: Record<string, DayRecord>;
  totalSessions: number;
  totalFocusMinutes: number;
  muted: boolean;
  ambient: AmbientKind;
}

const KEY = 'focus-familiar-v1';

export function todayKey(d = new Date()): string {
  // Local date, not UTC: a session at 11 PM in Vancouver must count
  // for the local day, or streaks and day stats land on the wrong date.
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadState(): SavedState {
  const fallback: SavedState = {
    treats: 0,
    unlocked: ['witch', 'pumpkin', 'vampire'],
    selectedCostume: null,
    days: {},
    totalSessions: 0,
    totalFocusMinutes: 0,
    muted: false,
    ambient: 'off',
  };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedState> & { lang?: unknown; nameZh?: unknown };
    // Drop fields from the old bilingual state: the app is English only now.
    delete parsed.lang;
    const merged: SavedState = { ...fallback, ...parsed };
    if (merged.ambient !== 'off' && merged.ambient !== 'rain' && merged.ambient !== 'fireplace' && merged.ambient !== 'forest') {
      merged.ambient = 'off';
    }
    return merged;
  } catch {
    return fallback;
  }
}

export function saveState(s: SavedState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // storage full or unavailable: stats just do not persist
  }
}

export function isLateNight(d = new Date()): boolean {
  const h = d.getHours();
  return h >= 21 || h < 5;
}

/** Consecutive days with at least one focus session, ending today (or yesterday). */
export function currentStreak(days: Record<string, DayRecord>): number {
  let streak = 0;
  const d = new Date();
  if (!days[todayKey(d)]?.sessions) {
    d.setDate(d.getDate() - 1);
  }
  while (days[todayKey(d)]?.sessions) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/**
 * Returns the next costume the user can work toward: the cheapest locked
 * costume with a cost > 0. Returns null when all costumes are unlocked.
 */
export function nextLockedCostume(unlocked: string[]): Costume | null {
  for (const c of COSTUMES) {
    if (c.cost > 0 && !unlocked.includes(c.id)) return c;
  }
  return null;
}
