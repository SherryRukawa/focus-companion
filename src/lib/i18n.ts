// English-only string table. The language toggle was removed at
// Sherry's request, so there is no second locale anymore.

export const STRINGS = {
  tagline: 'Your little companion for focused days.',
  focus: 'Focus',
  break: 'Break',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  reset: 'Reset',
  sessionsToday: 'Sessions today',
  focusToday: 'Focus today',
  totalFocus: 'Total focus',
  streak: 'Day streak',
  treats: 'Treats',
  wardrobe: 'Wardrobe',
  wardrobeHint:
    'Finish a focus session to earn 1 treat. Spend treats to unlock new costumes.',
  autoCostume: 'Auto (by mode)',
  unlock: 'Unlock',
  unlocked: 'Unlocked',
  wearing: 'Wearing',
  wear: 'Wear',
  notEnough: 'Not enough treats yet',
  focusDone: 'Focus done! Treat earned.',
  breakDone: 'Break over. Ready for the next round?',
  presetLabel: 'Session length',
  custom: 'Custom',
  customFocus: 'Focus minutes',
  customBreak: 'Break minutes',
  apply: 'Apply',
  minutes: 'min',
  lastDays: 'Last 28 days',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  lateNight: 'Late night mode: the Vampire is on duty.',
  madeBy: 'Made by Sherry Rukawa for Kiroween 2026.',
  studyWithSherry: 'Study with Sherry',
  sessionCount: 'Session',
  ofSessions: 'of today',
  sessions: 'sessions',
  soundPanel: 'Atmosphere',
  ambientOff: 'Quiet room',
  ambientRain: 'Rain',
  ambientFireplace: 'Fireplace',
  ambientForest: 'Forest at night',
  muteAll: 'Mute all sounds',
  stats: 'Progress',
  settings: 'Settings',
  close: 'Close',
  reduceMotion: 'Reduce motion',
  reduceMotionHint: 'Calms the cabin animations.',
  clearData: 'Clear saved progress',
  clearDataHint: 'Erases treats, costumes, and stats from this browser.',
  confirmClear: 'Are you sure? This cannot be undone.',
  costumeUnlocked: 'Costume unlocked!',
  treatEarned: '+1 treat',
  wizardExtend: 'Extend 5 minutes',
  wizardExtended: 'Session extended by 5 minutes.',
  treatProgress: 'treats to',
  exportProgress: 'Export progress',
  exportHint: 'Downloads your treats, costumes, and stats as a JSON file.',
  importProgress: 'Import progress',
  importHint: 'Load a progress file exported from this app.',
  importReplace: 'Import this file? This will replace your current progress.',
  importCancel: 'Cancel',
  importConfirm: 'Yes, replace',
  importErrorNotJson: 'The file is not valid JSON. Check that you chose the right file.',
  importErrorNotObject: 'The file format is not recognised. Check that you chose the right file.',
  importErrorWrongSchema: 'This file is not a Focus Familiar progress file, or it is from an incompatible version.',
  importSuccess: 'Progress imported.',
  progressData: 'Progress data',
  importPick: 'Choose a JSON file',
  share: 'Share',
  shareHint: 'Downloads a PNG progress card to post or send.',
  shareDone: 'Progress card downloaded.',
  shareFailed: 'Could not create the card.',
} as const;

export type StringKey = keyof typeof STRINGS;

/** Maker's public YouTube channel, linked from the footer. */
export const MAKER_CHANNEL_URL =
  'https://www.youtube.com/channel/UCqvogfzWrrTyKkhNJf6AtPg/';

export function t(key: StringKey): string {
  return STRINGS[key];
}

/** Screen-reader label for the ghost, using the costume name. */
export function ghostLabel(costumeName: string): string {
  return `Ghost companion wearing the ${costumeName} costume`;
}
