# Structure steering: Focus Familiar

```
focus-familiar/
  .kiro/
    steering/            product, tech, and structure guidance
    specs/focus-familiar/  requirements, design, tasks
    hooks/               Kiro hook definitions
  public/
    favicon.svg
  src/
    App.tsx              timer, stats, wardrobe, layout
    index.css            all styling, dark spooky theme
    main.tsx             React entry point
    components/
      Ghost.tsx          SVG ghost companion and costumes
      StreakCalendar.tsx 28 day streak grid
    lib/
      store.ts           types, costumes, presets, localStorage
      i18n.ts            English / Chinese string table
  index.html             page title and entry
  LICENSE                MIT
  README.md
  KIRO_USAGE.md          how Kiro was used on this project
  DEMO_SCRIPT.md         under 3 minute demo video script
  SUBMISSION_CHECKLIST.md
```

## Rules
- New shared logic goes in `src/lib/`, new visuals in `src/components/`.
- User-facing strings go in `src/lib/i18n.ts`, never hardcoded in JSX
  without a translation entry.
- Costume definitions live only in `src/lib/store.ts` (COSTUMES).
- Keep `src/App.tsx` as the single orchestrator. Do not split timer
  state across components.
