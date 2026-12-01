# Focus Familiar

A focus timer with a little ghost companion, built for Kiroween 2026
(Costume Contest category) by Sherry Rukawa.

The ghost wears a different costume for each session type, and the costume
is the interface: the mode is readable at a glance. Finish a focus session
to earn a treat, and spend treats to unlock new costumes.

Try it live: https://focus-companion-eo2.pages.dev/

## Costumes

- **Witch**: default for focus sessions.
- **Pumpkin**: default for breaks.
- **Vampire**: default for focus sessions late at night (9 PM to 5 AM).
- **Pirate** (3 treats), **Chef** (5 treats), **Wizard** (8 treats): unlockable.
- **Santa** (15 treats), **Snowman** (25 treats), **Reindeer** (40 treats): unlockable.

## Features

- A cozy fantasy study room: the twilight cabin illustration as the
  full-screen background, with twinkling stars, drifting clouds, a
  flickering candle glow, a lantern glow, and floating fireflies.
  All animation is CSS, with a reduced-motion fallback.
- Timer presets: 60/10 (Study with Sherry), 25/5 (Classic), 50/10
  (Deep work), plus custom lengths.
- Pause, resume, reset, and automatic focus to break switching.
- Treats and unlockable costumes, saved in localStorage. The wardrobe
  opens as a modal and shows a live ghost preview for every costume,
  plus a treat jar showing treats against the next locked costume.
- Export and import your progress as a JSON file, so a new browser or
  device does not wipe your treats and streak.
- 28 day streak calendar and stats: sessions today, focus minutes
  today, total focus minutes, day streak, in a bottom progress bar.
- English only. The Chinese toggle was removed Nov 29 at Sherry's request.
- Sound chime at the end of each phase, with a mute toggle, plus
  synthesized ambient sounds: rain, fireplace, and forest at night.
  Sounds are made in the browser with WebAudio and never autoplay.
- No backend, no sign-in, no accounts. Your data stays in your browser.

## Run it

```bash
npm install
npm run dev      # dev server
npm run build    # type check + production build
npm run preview  # serve the production build
```

## Kiro

This project was built spec-first with Kiro. See `KIRO_USAGE.md` for how
Kiro was used, and the `/.kiro` directory for the specs, steering docs,
and hooks. The `/.kiro` directory is part of the submission and must
never be added to `.gitignore`.

## Licence

MIT. See `LICENSE`.
