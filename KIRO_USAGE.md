# How Kiro was used on Focus Familiar

Kiroween 2026, Costume Contest category. This write-up is the honest
record of what Kiro did on this project and what still needs a signed-in
Kiro session.

## Costume Tier 2 session (Nov 29 redesign follow-up)

Date: after the Nov 29 redesign. Task: implement the Costume Tier 2 spec
(`.kiro/specs/costume-tier-2/`). Session ran non-interactively via
`kiro-cli chat`.

What changed:
- `src/lib/store.ts`: added Santa (15), Snowman (25), Reindeer (40) to
  COSTUMES. No schema change; old saves load with the new costumes locked.
- `src/components/Ghost.tsx`: added SVG costume layers for Santa
  (red hat with white trim and pompom, beard arc), Snowman (striped red
  scarf, carrot nose), and Reindeer (antlers, red glowing nose).
- `src/lib/i18n.ts`: added two English-only strings: `wizardExtend`
  ("Extend 5 minutes") and `wizardExtended` ("Session extended by 5
  minutes.").
- `src/App.tsx`: added the Wizard 5-minute extension (once per focus
  session, button visible only while running in focus mode as Wizard,
  flag resets on new focus session); added the Vampire dim feature
  (adds `vampire-dim` class to `<html>` when Vampire is worn and local
  time is 21:00 to 04:59, rechecked every minute).
- `src/index.css`: added `.wizard-extend-row` utility and the
  `html.vampire-dim` rules (deeper darken of background, panel, and
  vignette).
- `src/lib/store.test.ts`: 8 new tests covering tier 2 unlock costs,
  locked-costume guard, treat deduction, old save backward compatibility,
  Wizard once-per-session flag logic, Wizard button visibility matrix,
  and Vampire dim window.

Test result: 22/22 pass (was 14/14 before this session).
Build result: tsc -b and vite build both pass, 0 type errors, 0 lint
errors (same 2 pre-existing warnings as before).

Deviations from spec: none. Wardrobe previews were not re-done per task
3 (already complete). No Chinese strings added. No em dashes in any new
user-facing string.

Credit cost: not readable from the local session files for this run (the
v3 session format stores no metering total the way the review pass did);
the Kiro dashboard Usage section is authoritative. For scale, the Nov 26
review pass used about 1.26 credits.

**Credit discrepancy note:** The Kiro dashboard on Nov 30 reads 0 credits
used out of 50, while the CLI session files recorded about 1.26 credits for
the Nov 26 review pass. The two sources disagree. The dashboard is the
billing view and is treated as authoritative; the session-file total is a
local estimate from metering entries in the JSON and may not map one-to-one
to billed credits.

## Judge improvements, Nov 30, 2026 (Kiro CLI sessions)

After the judge re-review scored the entry 35/50 (was 29/50), with
Presentation lowest at 6 because the demo video did not exist and
nothing was submitted yet, two more Kiro agent sessions ran Nov 30,
before the free credits reset, both via `kiro-cli chat`:

1. Doc sync plus treat-jar progress indicator (commit 936822a):
   synced the stale docs to the shipped app (requirements, design,
   tasks, demo script, Devpost draft, checklist, README) and added a
   treat-jar row to the wardrobe showing treats against the next
   locked costume. Result: 28 of 28 tests pass, build green.
2. Export/import progress as JSON (commit 31d53b8): a Settings
   popover section to download progress as a JSON file and import it
   back, with schema validation that rejects malformed files, wrong
   app markers, unknown versions, and missing progress objects.
   Result: 42 of 42 tests pass, build green.

Credit cost for both runs is not readable from the local session
files; the Kiro dashboard is authoritative. The dashboard on Nov 30
read 0 credits used out of 50, resetting Nov 30, which conflicts
with the CLI's own Nov 26 metering (about 1.26 credits for the
review pass); see the credit discrepancy note above.

## Expressive ghost, Nov 30, 2026 (Kiro CLI session)

After the judge re-review scored the entry 40/50, Sherry asked for
more UX work on what the ghost should look like. One Kiro agent
session ran Nov 30 via `kiro-cli chat` (commit to follow): the
ghost's face now changes with the timer phase (determined eyes while
focusing, sleepy closed eyes with a floating Z on breaks, happy
closed eyes with a blush when a treat is earned), a short celebration
(jump plus sparkles) when a costume is unlocked, and costume
personality (the Wizard's hat tips when the extension is used, the
Vampire's eyes glow after 9 PM, Santa's hat bounces). Unlocking now
auto-closes the wardrobe so the celebration is visible. SVG plus CSS
animation only, no new assets or dependencies, and reduced motion
keeps calm static expressions with no bounce or sparkles. New files
`src/lib/expressions.ts` and `src/lib/expressions.test.ts` (7 tests).
Result: 50 of 50 tests pass, build green. Credit cost not readable
from the local session files; the Kiro dashboard is authoritative
(0 used out of 50, resets Dec 31, as read Nov 30 evening).

## PWA support, Nov 30, 2026 (Kiro CLI sessions)

Sherry asked to lift Impact and Kiro further and picked both the PWA
and a shareable focus card, PWA first. Two Kiro agent sessions ran
Nov 30 via `kiro-cli chat`. The first built the pieces (manifest,
service worker, PNG icons generated from the ghost artwork with
Sharp, registration helper, icon generator script) but stopped on a
model error before wiring them in; a focused follow-up session
wired the registration into main.tsx, added the manifest link,
theme-color, and apple-touch-icon to index.html, and added manifest
and registration tests. Result: 57 of 57 tests pass, build green,
and the built output contains the manifest, service worker, and
icons. Credit cost not readable from the local session files; the
Kiro dashboard is authoritative (0 used out of 50, resets Dec 31,
as read Nov 30 evening).

## Shareable focus card, Nov 30, 2026 (Kiro CLI session)

The second half of the same pick. One Kiro agent session ran Nov 30
via `kiro-cli chat`: a Share chip in the stats bar downloads a
1200x675 PNG card (Canvas API only, no new dependencies) showing the
ghost, streak, focus minutes today, lifetime minutes, treats, and
progress to the next costume, drawn in the cabin palette with the
ghost taken from the exact SVG path data so all nine costumes match
the in-app companion. Fully client-side; the only thing leaving the
browser is the downloaded PNG. New files `src/lib/shareCard.ts` and
`src/lib/shareCard.test.ts` (8 tests). Result: 65 of 65 tests pass,
build green. Credit cost not readable from the local session files;
the Kiro dashboard is authoritative (0 used out of 50, resets
Dec 31, as read Nov 30 evening).

## Channel link, Nov 30, 2026 (Kiro CLI session)

At Sherry's ask, one Kiro agent session ran Nov 30 via `kiro-cli
chat`: the footer now reads "Made by Sherry Rukawa for Kiroween
2026. Study with Sherry", with the second phrase linking to her
YouTube channel (https://www.youtube.com/channel/UCqvogfzWrrTyKkhNJf6AtPg/,
new tab, noopener noreferrer), styled in muted gold to match the
footer. New file `src/lib/footer.test.ts` (5 tests). Result: 70 of
70 tests pass, build green. Credit cost not readable from the local
session files; the Kiro dashboard is authoritative (0 used out of
50, resets Dec 31, as read Nov 30 evening).

## Share card layout fix, Dec 3, 2026 (Kiro CLI session)

While building the demo video, the downloaded progress card showed
a layout bug: the treats number, the progress line, and the Treats
label overlapped the progress bar. One Kiro agent session ran Dec 3
via `kiro-cli chat`: it tightened the row spacing, moved the bar
down inside the panel, extracted the layout into a pure
`cardLayout()` function, and added an overlap test. The session was
interrupted by a connection reset before its final verification;
Muse completed the test assertions and verified the result: 72 of
72 tests pass, build green, and the regenerated card renders
cleanly. Credit cost not readable from the local session files;
the Kiro dashboard is authoritative.

## What Kiro did

### 1. Spec-driven development
The build followed Kiro's spec workflow, in order:
- **Steering** (`.kiro/steering/`): `product.md` sets the concept,
  audience, and hard rules (no backend, no em dashes, public name
  "Sherry Rukawa", no reuse of earlier projects). `tech.md` sets the
  stack and commands. `structure.md` sets the file layout.
- **Requirements** (`.kiro/specs/focus-familiar/requirements.md`):
  seven requirement groups written as EARS-style statements covering
  the timer, presets, session flow, costumes, stats, language, and
  constraints.
- **Design** (`.kiro/specs/focus-familiar/design.md`): component map,
  data model, styling direction, sound design, and costume resolution.
- **Tasks** (`.kiro/specs/focus-familiar/tasks.md`): 17 tasks with
  checkboxes, checked off as they were completed.

### 2. Hooks
Two hook files in `.kiro/hooks/`, written in Kiro's v1 hook schema
(verified against the Kiro docs at kiro.dev):
- `build-check.json`: runs `npm run build` whenever the agent saves a
  source file, and prints the live task list at session start.
- `guards.json`: warns if an em dash appears in the user-facing string
  table, and warns if `.gitignore` is ever edited to exclude `.kiro`
  (which would disqualify the entry).
Command hooks run without consuming credits.

### 3. Steering as working memory
The steering files were the source of truth during the build. Every
decision in the code (presets, costume costs, localStorage schema,
no-em-dash rule) traces back to a line in steering or the spec.

## Kiro CLI sign-in and review pass (Nov 26, 2026)

### Sign-in: succeeded
The CLI is signed in to Sherry's account. The sign-in went through the
device flow: Sherry approved the code in her browser ("Request approved.
Kiro CLI can now access your data in Kiro."), and `kiro-cli whoami`
reports "Logged in with Builder ID". Account: sherryrukawa9@gmail.com,
Kiro Free plan, 50 credits, usage resets Nov 30, 2026. CLI version
3.6.2, installed at `~/.local/bin/kiro-cli` (the shell needs
`~/.local/bin` on PATH). Kiro CLI sign-in goes through AWS IAM Identity
Center (view.awsapps.com) because Kiro is an AWS product; that page is
Kiro's login, not an AWS console account.

Two earlier device codes expired unused before this one: CDQN-HMFR (never
approved) and FWXV-TQFW (approved by Sherry, but the waiting login
process had already been stopped, so no session was stored from it).
Lesson recorded: do not stop a waiting login while she is deciding.

API keys are NOT available on the Free plan (verified from Kiro's own
docs, Nov 26: API keys need Pro, Pro+, Pro Max, or Power). The device
flow is the only free CLI route. No paid plan or trial was started.

### Review pass: ran Nov 26, 2026
One non-interactive CLI run (`kiro-cli chat --no-interactive`, read-only,
the agent made no file edits) reviewed `src/` against the steering files
and the spec: code review, accessibility check, and spec compliance
check. It returned 35 numbered findings. The verdict:

Must fix (all fixed):
- `todayKey()` used UTC dates, so sessions after 5 PM in Vancouver were
  recorded on the next day, breaking streaks and day stats. Now uses the
  local date (`store.ts`).
- The ticking clock had `aria-live="polite"`, which would announce the
  time to a screen reader every second. Removed; the phase-change toast
  now has `role="status"` so only phase changes are announced.
- No `prefers-reduced-motion` handling. Added a media query that stops
  the ghost float and the progress-bar transition.
- The HTML `lang` attribute stayed `en` after switching to Chinese.
  The app now sets `document.documentElement.lang` on toggle.
- The phase-change effect could credit a treat twice on a double
  invocation (Strict Mode in dev). Guarded with a ref, cleared on
  reset and preset changes.

Should fix (all fixed):
- Tab title compared against the focus length even during breaks; now
  compares against the current phase length.
- Round number did not reset on Reset or preset change; now resets to 1.
- Ghost mood was derived by comparing translated toast strings, so a
  language switch mid-session lost the happy face. Toast is now a key,
  translated at render time.
- Every chime created a new unclosed `AudioContext`. One shared context
  is now reused and resumed if suspended.
- Streak grid cells were plain divs with no screen-reader text. The
  grid is now a list with a labelled cell per day (date and session
  count, localized).
- Toggle buttons had no `aria-pressed`: added to the sound toggle, the
  preset buttons, and the Auto costume button.
- The ghost SVG label used the English costume id. It now uses the
  localized costume name via `ghostLabel()` in `i18n.ts`.
- The `unlock` handler used a stale closure; now a functional update
  with the guard and deduction in one step, so a fast double-click
  cannot deduct twice.
- Three dead i18n strings (`skipBreak`, `startBreak`, `backToFocus`)
  were removed; they were defined but never used.

Left as-is (per the review verdict): the narrow start/pause race near
zero (self-correcting), the shallow merge in `loadState` (fine for a
local-only app), and the wardrobe card divs (buttons inside are
reachable). Contrast was checked and passes: muted text on panels is
about 7.8:1, the orange primary button text is about 7.5:1.

### Test-suite gap: fixed
The earlier build report said "10/10 store-logic tests pass", but no
test file existed. That claim is now replaced by a real committed suite:
`src/lib/store.test.ts`, 12 tests over costumes, presets, local-date
handling, late-night detection, streak math, and localStorage roundtrip
(including corrupt data and storage failure), run with `node:test`
(`npm test`, no extra dependencies; Node does not provide localStorage,
so the test installs a small in-memory stand-in). Result: 12/12 pass.
`tsconfig.app.json` now includes the `node` types so `tsc` typechecks
the test file too. Production build (`tsc + vite`) passes, `oxlint`
reports 0 errors and the same 2 pre-existing warnings about setState in
the phase-change effect (by design: the spec puts phase changes in one
effect). The built page was smoke-tested with `vite preview`: page and
bundle both return 200.

### Credits used by the review pass
About **1.26 credits**, summed from the metering entries in the CLI's
own session file for the review run
(`~/.kiro/sessions/cli/8a0228be-11c4-40f6-b8d2-b3adc46d1c3b.json`,
`metering_usage`, five entries totalling 1.2621). That is the session
file's figure, not the dashboard; the dashboard balance was not
re-checked here, so treat the dashboard as authoritative. Starting
point was 0 of 50 used, so roughly 48.7 of 50 should remain, expiring
with the Nov 30 reset.

### Login attempt, Nov 26, 2026 (failed, no session, 0 credits used)
An earlier login was attempted in the sandbox with
`kiro-cli login --license free --social google --use-device-flow`.
It failed before any sign-in: the OIDC client-registration request
errored out (`dispatch failure (io error)` reaching
`oidc.us-east-1.amazonaws.com/client/register`), and the action was
not retried. No Kiro agent session ran, no credits were spent. The
sign-in later succeeded through the device flow described above.

## The 4,000 Kiroween credits

First skipped, then reversed the same morning (Nov 26): Sherry wants to
apply for the 4,000 free Kiroween credits after all ("still apply for
the free credits"). The request was SUBMITTED Nov 26 (Google Form,
"Your response has been recorded"; Kiro user ID
d-9067c98495.946814b8-00e1-703e-9e7b-92cbfeb053b4; Devpost profile name
changed to HeChen Song first so it matches her ID for the Didit check,
while her public name stays "Sherry Rukawa"). Pending from her: the
Didit ID check (selfie + government ID) when the email arrives. The
Didit email was checked at 9:14 AM Nov 26 (inbox + spam): NOT arrived
yet. Morning and evening reminder crons are live until she confirms
the check is done. Credits are reviewed within about 48 business hours;
redeem the code by Dec 4, 2026; redeemed credits expire Dec 31, 2026.

## Nov 29 visual redesign (not a Kiro session)

On Nov 29 Sherry asked for a complete UI/UX redesign: the twilight
cabin illustration as the full-screen background, animated atmosphere,
a wardrobe modal, synthesized ambient sounds, and the Chinese toggle
removed entirely. That redesign was built by Muse (her assistant),
not by a Kiro agent session, and it spent no Kiro credits. It is
recorded here so the usage record stays honest: the Kiro-built and
Kiro-reviewed work above is unchanged, and this redesign is separate
from it.
