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
  ambient: "off" | "rain" | "fireplace" | "forest"
}
```
The `lang` field was removed when the Chinese toggle was dropped. Old saves
that contain `lang` have that field stripped on load.

## Styling
A full-screen cozy twilight cabin illustration is the background. The cabin
interior, bookshelves, candle, and lantern are drawn in CSS layers. Animated
atmosphere sits on top: twinkling stars, drifting clouds, a flickering candle
glow, a lantern glow, and floating fireflies. All animation uses CSS keyframes
with a `prefers-reduced-motion` fallback that stops motion.

Foreground panels float over the cabin with a semi-transparent warm dark
background (`rgba(30, 19, 11, 0.95)`) and gold borders (`--gold`). Text is
warm cream (`--cream`). Orange is the action color. The wardrobe opens as a
modal overlay. The timer, presets, and custom inputs share one panel at center.
Stats live in a bottom bar that expands to a 28-day streak calendar.

Layout is single-column on mobile; on desktop the cabin fills the viewport and
the content sits in a constrained room column at center.

## Sound
A three-note WebAudio sine chime (523, 659, 784 Hz) on phase end.
Created lazily on the first user gesture so browsers allow it.
Muted flag suppresses it.

## Costume resolution
`selectedCostume` wins when set. Otherwise: break gives Pumpkin, focus
between 9 PM and 5 AM gives Vampire, focus otherwise gives Witch.
