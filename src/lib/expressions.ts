// Ghost expression mapping: timer phase to face, plus the animation
// class plan for the ghost wrapper. Pure logic so it can be tested in
// Node without rendering.

export type GhostMood = 'focus' | 'break' | 'done';
export type EyeStyle = 'determined' | 'sleepy' | 'happy';

/** Determined eyes while focusing, sleepy closed eyes during breaks, happy closed eyes when a treat is earned. */
export function eyesForMood(mood: GhostMood): EyeStyle {
  switch (mood) {
    case 'focus':
      return 'determined';
    case 'break':
      return 'sleepy';
    case 'done':
      return 'happy';
  }
}

/** Blush shows only when a treat was just earned. */
export function blushForMood(mood: GhostMood): boolean {
  return mood === 'done';
}

/** The tiny floating Z shows only during breaks. */
export function zForMood(mood: GhostMood): boolean {
  return mood === 'break';
}

/** Vampire eyes glow when it is late night (9 PM to 5 AM). */
export function eyesGlow(costume: string, lateNight: boolean): boolean {
  return costume === 'vampire' && lateNight;
}

/** Santa's hat always bounces gently; only Santa. */
export function hatBounces(costume: string): boolean {
  return costume === 'santa';
}

export interface WrapInput {
  mood: GhostMood;
  /** A focus session just finished and a treat was earned. */
  treatEarned: boolean;
  /** A new costume was just unlocked. */
  costumeUnlocked: boolean;
  /** The manual reduced-motion setting. OS preference is handled in CSS. */
  reduceMotion: boolean;
}

/**
 * Class list for the ghost wrapper. Under reduced motion no animation
 * classes are applied at all: the expression stays, the bounce and
 * sparkles do not.
 */
export function ghostWrapClass(input: WrapInput): string {
  const classes = ['ghost-wrap', `ghost-${input.mood}`];
  if (input.reduceMotion) return classes.join(' ');
  if (input.treatEarned) classes.push('celebrating');
  if (input.costumeUnlocked) classes.push('unlock-celebrating');
  return classes.join(' ');
}
