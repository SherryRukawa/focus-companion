// Focus Familiar: local persistence, costumes, and session records.
// Everything lives in localStorage. No backend, no accounts.

export type Mode = 'focus' | 'break';

export interface Costume {
  id: string;
  nameEn: string;
  nameZh: string;
  cost: number; // treats needed to unlock; 0 means unlocked by default
  defaultFor: Mode | 'late-night' | null;
}

export const COSTUMES: Costume[] = [
  { id: 'witch', nameEn: 'Witch', nameZh: '女巫', cost: 0, defaultFor: 'focus' },
  { id: 'pumpkin', nameEn: 'Pumpkin', nameZh: '南瓜', cost: 0, defaultFor: 'break' },
  { id: 'vampire', nameEn: 'Vampire', nameZh: '吸血鬼', cost: 0, defaultFor: 'late-night' },
  { id: 'pirate', nameEn: 'Pirate', nameZh: '海盗', cost: 3, defaultFor: null },
  { id: 'chef', nameEn: 'Chef', nameZh: '厨师', cost: 5, defaultFor: null },
  { id: 'wizard', nameEn: 'Wizard', nameZh: '巫师', cost: 8, defaultFor: null },
];

export interface Preset {
  id: string;
  nameEn: string;
  nameZh: string;
  focusMin: number;
  breakMin: number;
}

export const PRESETS: Preset[] = [
  { id: 'sherry-60-10', nameEn: 'Study with Sherry 60/10', nameZh: '和 Sherry 一起学习 60/10', focusMin: 60, breakMin: 10 },
  { id: 'classic-25-5', nameEn: 'Classic 25/5', nameZh: '经典 25/5', focusMin: 25, breakMin: 5 },
  { id: 'deep-50-10', nameEn: 'Deep work 50/10', nameZh: '深度工作 50/10', focusMin: 50, breakMin: 10 },
];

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
  lang: 'en' | 'zh';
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
    lang: 'en',
  };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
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
