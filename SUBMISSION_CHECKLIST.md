# Focus Familiar: submission checklist

Kiroween 2026, Costume Contest. Deadline: **Friday Dec 4, 2026, 2:00 PM PT**.
Target: app done by Dec 2, submission filed Dec 3.

## Done (verified Nov 26, 2026)

- [x] App built: timer, presets (60/10, 25/5, 50/10, custom), pause/resume/reset
- [x] Ghost companion with 6 costumes (Witch, Pumpkin, Vampire, Pirate, Chef, Wizard)
- [x] Treats and unlock system, persisted in localStorage
- [x] Streak calendar (28 days) and stats
- [x] English / Chinese toggle, sound toggle
- [x] Production build passes (`npm run build`) and the built page serves (HTTP 200)
- [x] No em dashes in user-facing text (checked)
- [x] `/.kiro` at repo root with specs, steering, hooks; NOT in `.gitignore`
- [x] MIT licence, README, Kiro usage write-up, demo script
- [x] Local git repo committed
- [x] Kiro CLI 3.6.2 installed in the build sandbox

- [x] Kiro CLI sign-in done Nov 26 (device flow, sherryrukawa9@gmail.com);
  review pass done the same day (35 findings, UTC date bug fixed, a11y
  fixes, 12 store tests, 12/12 pass, build green, about 1.26 credits used)
- [x] GitHub repo public: https://github.com/SherryRukawa/focus-companion
  (commit b772321e, 32 files, MIT licence, /.kiro at root)
- [x] Deployed live Nov 26: https://focus-companion-eo2.pages.dev/
  (Cloudflare Pages project focus-companion, auto-deploy on; verified
  loading: Witch ghost, 60:00 timer, presets, stats, wardrobe)
- [x] README carries the live link
- [x] Nov 29 redesign deployed Nov 30: cozy cabin room, English only
  (Chinese toggle removed), wardrobe modal with live ghost previews,
  ambient sounds; 14 of 14 tests pass, build passes
- [x] Costume tier 2 built by a real Kiro agent session Nov 30
  (Kiro CLI, sherryrukawa9): Santa at 15, Snowman at 25, Reindeer at
  40, Wizard 5 minute extension, Vampire dim after 9 PM; 22 of 22
  tests pass, build passes; deployed Nov 30 (commits 8c13693 and
  45e66b7, cabin.jpg in repo at the new HEAD, Cloudflare auto-deploy
  triggered, live link checked Nov 30)
- [x] Judge improvements done Nov 30 by Kiro agent sessions and
  deployed: treat-jar progress indicator in the wardrobe
  (commit 936822a, 28 of 28 tests) and export/import of progress as
  JSON (commit 31d53b8, 42 of 42 tests); Devpost draft, KIRO_USAGE.md,
  and README updated to match the shipped app
- [x] Devpost draft updated Nov 30 to match the deployed app:
  English only, 9 costumes with tier 2 costs and functions, Kiro
  section records the Nov 30 tier 2 session

## Still needs Sherry

- [ ] **4,000 Kiroween credits**: request submitted Nov 26, under review
  (up to about 48 business hours). The Didit ID check email arrives only
  after review; do the selfie plus government ID step when it lands.
  Redeem any code by Dec 4, credits expire Dec 31. Free plan: fresh 50
  credits for December, 0 used as of Nov 30 evening, resets Dec 31
  (dashboard authoritative).
- [ ] **Demo video**: record from `DEMO_SCRIPT.md`, under 3 minutes, upload
  to YouTube and set it **public** (Kiroween rules require public, verified
  on the Devpost page Dec 1), keep the link.
- [ ] **Devpost submit** (before Dec 4, 2:00 PM PT): category Costume
  Contest. Needs: public GitHub repo link, working app link, description,
  demo video link, and the Kiro usage write-up (from `KIRO_USAGE.md`).
  Paste-ready copy is in `DEVPOST_SUBMISSION_DRAFT.md`.
- [x] **Score lift (judges rated 29/50 on Nov 26)**: second costume
  tier at 15, 25, and 40 treats, wardrobe previews, and costumes with
  functions. Done Nov 30 by the Kiro agent session; see `KIRO_USAGE.md`
  for the honest record of what Kiro has done so far.

## Do not do

- Do not add `/.kiro` to `.gitignore`. That disqualifies the entry.
- Do not reuse code from the 1% Club site or the Asian Mum game.
- Do not spend money. No paid trial, no paid deploy.
