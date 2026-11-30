# Costume Tier 2: tasks

Kiro agent session checklist. Work top to bottom; run `npm run build`
and the store tests after each task that touches code. Log the session
in `KIRO_USAGE.md` when done: date, credits used, what changed, and the
test count.

- [ ] 1. Add tier 2 costumes to the store
  - Add Santa (15), Snowman (25), Reindeer (40) to `COSTUMES` in
    `src/lib/store.ts`, English names only (`{ id, name, cost,
    defaultFor: null }`); no Chinese names anywhere.
  - Confirm the existing unlock path deducts the cost and persists the
    unlock; do not add a second unlock path.
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 2. Draw the three new costume layers
  - Add Santa, Snowman, and Reindeer layers to `Ghost.tsx`, following the
    existing per-costume blocks and palette.
  - Verify each one reads clearly at the small wardrobe preview size.
  - _Requirements: 1.1, 2.1_

- [x] 3. Wardrobe previews (already done by the Nov 29 redesign)
  - The wardrobe modal in `src/components/Wardrobe.tsx` already renders
    a small `Ghost` preview inside every costume card; locked cards are
    dimmed with the cost shown, unlocked cards full brightness. Do not
    re-do this; just confirm the three new costumes appear the same way.
  - _Requirements: 2.1, 2.2, 2.3_

- [ ] 4. Wizard 5-minute extension
  - Add the per-session extension flag, the extend control (focus
    sessions only, Wizard worn, once per session), and the aria-live
    announcement. Add English-only strings to `i18n.ts`.
  - _Requirements: 3.1, 3.2, 3.3_

- [ ] 5. Vampire dim after 9 PM
  - Add the `vampire-dim` root class when Vampire is worn between 21:00
    and 05:00, with the CSS in `index.css`; remove it outside the window
    or when the costume changes.
  - _Requirements: 3.4, 3.5_

- [ ] 6. Tests
  - Extend `src/lib/store.test.ts`: tier 2 unlock costs, locked costume
    cannot be selected, unlock deducts treats, old save loads with new
    costumes locked. Cover the Wizard once-per-session rule and the
    Vampire dim window.
  - _Requirements: 4.2_

- [ ] 7. Verify and record
  - Run `npm run build` (must pass) and the full test suite (all pass,
    including the new tests).
  - Check user-facing strings for em dashes; English only, no Chinese
    strings anywhere.
  - Confirm reduced-motion mode still respected.
  - Update `KIRO_USAGE.md` with the session record, and update the demo
    script note if the new costumes change what the video should show.
  - _Requirements: 4.1, 4.3, 4.4_
