# Focus Familiar: Devpost submission draft

Kiroween 2026, Costume Contest. Deadline: Friday Dec 4, 2026, 2:00 PM PT.
Target: file Dec 3. Paste-ready copy below; fill the demo video link
once the video is recorded. Nothing here is submitted until Sherry files
it on Devpost herself.

## Links

- Live app: https://focus-companion-eo2.pages.dev/
- Public repo: https://github.com/SherryRukawa/focus-companion
- Demo video: [PASTE YOUTUBE LINK HERE, unlisted is fine]
- Devpost account: sherryrukawa9 (profile name HeChen Song; public
  creator name Sherry Rukawa)

## Title

Focus Familiar

## Tagline

A focus timer with a little ghost who dresses for the job.

## Description (paste into Devpost)

Focus Familiar is a focus timer with a ghost companion. The ghost wears
a different costume for each session type, and the costume is the
interface: you can tell the mode at a glance without reading a word.

Start a 60 minute focus session and the ghost wears the Witch costume.
Take a break and it changes into Pumpkin. Focus late at night and the
Vampire takes over. Every finished focus session earns a treat, and
treats unlock new costumes: Pirate at 3, Chef at 5, Wizard at 8.

It is built for real study sessions. Presets cover my own format
(60 focus, 10 break), the classic 25 and 5, deep work at 50 and 10, and
custom lengths, with pause, resume, and reset. A 28 day streak calendar
and session stats track progress. The interface is bilingual, English
and Chinese, with sound on or off. There is no backend, no sign-in, and
no account. Your data stays in your browser.

I built it because I study with a timer every morning, and I wanted the
timer itself to feel like company. The ghost is that company, and its
costume tells me what kind of time I am in.

## How Kiro was used (paste into the Kiro section, or attach KIRO_USAGE.md)

Honest record, matching `KIRO_USAGE.md` in the repo:

- Spec first: steering docs (product, tech, structure), then EARS-style
  requirements, a design doc, and a 17-task checklist in `.kiro/specs/`,
  all committed in the repo.
- Hooks: a build check that runs `npm run build` whenever a source file
  is saved, and guards that warn about em dashes in user-facing text
  and about excluding `/.kiro` from the repo.
- Kiro CLI review pass on Nov 26, 2026 (signed in as sherryrukawa9):
  a read-only review that found 35 issues, including a UTC date bug
  that put post-5 PM sessions on the next day, screen reader fixes, and
  reduced-motion support. Fixes landed with 12 new store tests, 12 of 12
  passing, build green, about 1.26 credits used.
- The code itself was written by hand following the spec, not generated
  by a Kiro agent session. If the costume tier 2 build runs as a Kiro
  agent session before submission, update this section with its date,
  credit cost, and what it changed, and update `KIRO_USAGE.md` the same
  way.

## Category

Costume Contest

## Checklist before filing

- [ ] Demo video recorded from `DEMO_SCRIPT.md`, uploaded, link pasted above
- [ ] Live link and repo link open in a logged-out browser
- [ ] If the tier 2 Kiro agent session ran, the Kiro section above is updated
- [ ] Description has no em dashes and uses the public name Sherry Rukawa
