# Product steering: Focus Familiar

## What it is
Focus Familiar is a focus timer web app with a little ghost companion.
The ghost wears a different costume for each session type, and the costume
is the interface: the mode is readable at a glance. Finishing a focus
session earns a treat. Treats unlock extra costumes.

## Audience
Study-with-me viewers and solo studiers. The app is built for Sherry
Rukawa, a study streamer, and her community. Her default session format
is 60 minutes of focus and 10 minutes of break, so that preset is first.

## Rules that never bend
- No backend, no sign-in, no accounts. All state lives in localStorage.
- No em dashes in any user-facing text. Use commas or short sentences.
- Public name on the project is "Sherry Rukawa", never "Sherry Song".
  "Sherry Song" is for job applications only.
- Never reuse code from the 1% Club site or the Asian Mum OpenGame game.
  This is a new project, built for Kiroween 2026.
- Keep scope tight. Cut a feature before slipping the deadline.
- English first. A small English/Chinese toggle is included because the
  audience is bilingual, but every string must exist in English.

## Costumes
- Witch: default for focus sessions.
- Pumpkin: default for breaks.
- Vampire: default for focus sessions late at night (9 PM to 5 AM).
- Pirate (3 treats), Chef (5 treats), Wizard (8 treats): unlockable.
- The wardrobe lets the user wear any unlocked costume, or Auto by mode.
