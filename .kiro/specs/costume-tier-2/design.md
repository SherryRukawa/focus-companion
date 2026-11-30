# Costume Tier 2: design

Follow-up to `.kiro/specs/focus-familiar/design.md`. Reuses the existing
patterns: one SVG ghost body in `src/components/Ghost.tsx` with costume
layers drawn on top, the `COSTUMES` table and treat balance in
`src/lib/store.ts`, the wardrobe modal in `src/components/Wardrobe.tsx`,
and the English-only string table in `src/lib/i18n.ts`. English only
since the Nov 29 redesign: no Chinese strings, no language toggle, no
`nameZh` field. The `COSTUMES` shape is now `{ id, name, cost,
defaultFor }`.

## New costumes

Add three entries to `COSTUMES` in `store.ts`, same shape as the existing
ones (`id`, `name`, `cost`, `defaultFor: null`):

| id | name | cost |
|----|------|------|
| santa | Santa | 15 |
| snowman | Snowman | 25 |
| reindeer | Reindeer | 40 |

New SVG layers in `Ghost.tsx`, one block per costume id, following the
existing per-costume blocks (witch, pumpkin, vampire, pirate, chef,
wizard). Keep each layer simple shapes in the existing palette so the
ghost stays readable at small preview sizes. Santa: red hat with white
trim and a small beard arc. Snowman: carrot nose and a striped scarf.
Reindeer: antlers and a red nose.

Existing defaults do not change: Witch stays the focus default, Pumpkin
the break default, Vampire the late-night default. Tier 2 costumes are
never defaults; they are worn only when the user selects them.

## Wardrobe previews

Already done by the Nov 29 redesign: the wardrobe modal in
`src/components/Wardrobe.tsx` renders the existing `Ghost` component
at a small size in every costume card, locked cards are dimmed and show
the cost, unlocked cards are full brightness. A Kiro session must not
re-do this; it only adds the three new costumes to the same modal.
Reduced motion: previews are static by construction, no animation is added.

## Wizard extension

State: a per-session flag in the timer state (not persisted), reset when
a focus session starts. The App renders an "Extend 5 minutes" control
only while a focus session is running, the selected costume is Wizard,
and the flag is unused. Clicking it adds 300 seconds to the remaining
time, sets the flag, and announces the change through the existing
aria-live phase announcements. The control never appears during breaks
or when another costume is worn. New i18n strings: extend label and
confirmation, English only.

## Vampire dim

When the selected costume is Vampire and local time is 21:00 or later,
or before 05:00, the App adds a `vampire-dim` class to the root element.
CSS in `index.css` lowers background brightness further than the
existing late-night styling. The class is removed when the costume
changes or the time window ends. Check on minute boundaries and on
costume change; no per-second timer work.

## Data model

No schema migration. The store already persists `treats`,
`unlocked: string[]`, and `selectedCostume: string | null`. Tier 2
costumes are plain new ids in the same arrays. Old saves load unchanged;
the three new costumes simply start locked. Unlock cost is deducted
from `treats` by the existing unlock path; no second code path.

## Tests

Extend `src/lib/store.test.ts`: unlock at exactly 15, 25, and 40
treats; locked costume cannot be selected; unlock deducts the cost;
old save shape loads with the new costumes locked. Wizard extension
once-per-session and the Vampire dim window are covered by a small
timer-state test next to the store tests, or by the same file if that
fits the existing structure.
