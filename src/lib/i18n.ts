// Small English / Chinese string table. English first, Chinese second.

export type Lang = 'en' | 'zh';

const STRINGS = {
  tagline: {
    en: 'A little ghost keeps you company while you focus.',
    zh: '一只小幽灵陪你一起专注。',
  },
  focus: { en: 'Focus', zh: '专注' },
  break: { en: 'Break', zh: '休息' },
  start: { en: 'Start', zh: '开始' },
  pause: { en: 'Pause', zh: '暂停' },
  resume: { en: 'Resume', zh: '继续' },
  reset: { en: 'Reset', zh: '重置' },
  sessionsToday: { en: 'Sessions today', zh: '今日场次' },
  focusToday: { en: 'Focus today', zh: '今日专注' },
  totalFocus: { en: 'Total focus', zh: '累计专注' },
  streak: { en: 'Day streak', zh: '连续天数' },
  treats: { en: 'Treats', zh: '糖果' },
  wardrobe: { en: 'Wardrobe', zh: '衣柜' },
  wardrobeHint: {
    en: 'Finish a focus session to earn 1 treat. Spend treats to unlock new costumes.',
    zh: '完成一次专注可获得 1 颗糖果，用糖果解锁新装扮。',
  },
  autoCostume: { en: 'Auto (by mode)', zh: '自动（按模式）' },
  unlock: { en: 'Unlock', zh: '解锁' },
  unlocked: { en: 'Unlocked', zh: '已解锁' },
  wearing: { en: 'Wearing', zh: '穿戴中' },
  wear: { en: 'Wear', zh: '穿戴' },
  notEnough: { en: 'Not enough treats yet', zh: '糖果还不够' },
  focusDone: { en: 'Focus done! Treat earned.', zh: '专注完成！获得 1 颗糖果。' },
  breakDone: { en: 'Break over. Ready for the next round?', zh: '休息结束，准备下一轮了吗？' },
  presetLabel: { en: 'Session length', zh: '时长选择' },
  custom: { en: 'Custom', zh: '自定义' },
  customFocus: { en: 'Focus minutes', zh: '专注分钟' },
  customBreak: { en: 'Break minutes', zh: '休息分钟' },
  apply: { en: 'Apply', zh: '应用' },
  minutes: { en: 'min', zh: '分钟' },
  lastDays: { en: 'Last 28 days', zh: '最近 28 天' },
  soundOn: { en: 'Sound on', zh: '声音开' },
  soundOff: { en: 'Sound off', zh: '声音关' },
  lateNight: { en: 'Late night mode: the Vampire is on duty.', zh: '深夜模式：吸血鬼值班中。' },
  madeBy: { en: 'Made by Sherry Rukawa for Kiroween 2026.', zh: '由 Sherry Rukawa 为 Kiroween 2026 制作。' },
  sessionCount: { en: 'Session', zh: '第' },
  ofSessions: { en: 'of today', zh: '场' },
  sessions: { en: 'sessions', zh: '次专注' },
} as const;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey): string {
  return STRINGS[key][lang];
}

/** Screen-reader label for the ghost, using the localized costume name. */
export function ghostLabel(lang: Lang, costumeName: string): string {
  return lang === 'en'
    ? `Ghost companion wearing the ${costumeName} costume`
    : `穿着${costumeName}装扮的幽灵伙伴`;
}
