# Design: Focus Familiar

## Overview
A single page React app. One orchestrator component (`App.tsx`) owns all
timer state. Small presentational components render the ghost and the
streak grid. All persistence is localStorage. No backend.

## Components

### App.tsx
Owns: saved state (treats, unlocked costumes, days, totals, language,
muted), preset selection, mode, seconds left, running flag, toast, round.
Runs a 1 second interval while running. One effect watches for the timer
reaching zero and performs the phase change: chime, record session,
award treat, switch mode, restart the next phase.

### Ghost.tsx
Inline SVG, viewBox 0 0 220 260. One ghost body with a wavy hem, eyes,
and cheeks. Costume layers are conditional SVG groups:
- Witch: purple pointed hat with gold band and buckle.
- Pumpkin: orange pumpkin cap with stem and carved face.
- Vampire: dark red cape behind the body, red collar, fangs.
- Pirate: black bandana, eyepatch, gold earring.
- Chef: tall white pleated chef hat.
- Wizard: purple starry pointed hat.
Mood changes the face: focus has an open mouth, break has a smile, done
has happy closed eyes and a toothy grin. A CSS float animation bobs the
ghost gently.

### StreakCalendar.tsx
Renders the last 28 days as a grid. Each cell is filled when that day
has at least one recorded focus session. Today has a purple outline.
Hovering a cell shows the date and session count.

## Data model (localStorage key `focus-familiar-v1`)
```ts
{
  treats: number,
  unlocked: string[],        // costume ids, defaults: witch, pumpkin, vampire
  selectedCostume: string | null, // null means Auto by mode
  days: { "2026-11-26": { sessions: number, focusMinutes: number } },
  totalSessions: number,
  totalFocusMinutes: number,
  muted: boolean,
  lang: "en" | "zh"
}
```

## Styling
Dark plum background with radial purple and orange glows. Panels are
deep purple with soft borders. Orange is the action color, lavender is
the secondary accent. Green marks completed states. Layout is two
columns on desktop, one column under 820px.

## Sound
A three-note WebAudio sine chime (523, 659, 784 Hz) on phase end.
Created lazily on the first user gesture so browsers allow it.
Muted flag suppresses it.

## Costume resolution
`selectedCostume` wins when set. Otherwise: break gives Pumpkin, focus
between 9 PM and 5 AM gives Vampire, focus otherwise gives Witch.
