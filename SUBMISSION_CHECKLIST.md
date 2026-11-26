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

## Still needs Sherry

- [ ] **Kiro sign-in (before Nov 30, 2026)**: her free Kiro credits expire
  Nov 30 (Free plan: 0 of 50 credits used). Run `kiro-cli login` in the
  sandbox, or provide a KIRO_API_KEY through the secure flow. Then the
  agent runs a Kiro-powered review pass (code review, accessibility check,
  spec compliance check). Without this, the entry is still valid, but no
  Kiro agent session has run on the code.
- [ ] **4,000 Kiroween credits**: she reversed the skip and wants to apply
  after all. Still needs from her: her Kiro user ID (paste it, the browser
  cannot read it back) and the Devpost profile-name call (request needs
  her Devpost name to match her legal name, HeChen Song, for the Didit ID
  check; public name stays "Sherry Rukawa").
- [ ] **GitHub push**: `gh` is not logged in here. From the repo folder:
  `gh repo create focus-familiar --public --source=. --push`
  (or create the repo on github.com and push manually). The repo must be
  public with an MIT licence and `/.kiro` at the root.
- [ ] **Deploy**: Cloudflare Pages, free. Either `npx wrangler pages deploy dist`
  after `wrangler login`, or drag the `dist/` folder into the Pages dashboard.
  Record the live link here once it exists: _______________
- [ ] **Demo video**: record from `DEMO_SCRIPT.md`, under 3 minutes, upload
  to YouTube (unlisted is fine), keep the link.
- [ ] **Devpost submit** (before Dec 4, 2:00 PM PT): category Costume
  Contest. Needs: public GitHub repo link, working app link, description,
  demo video link, and the Kiro usage write-up (from `KIRO_USAGE.md`).

## Do not do

- Do not add `/.kiro` to `.gitignore`. That disqualifies the entry.
- Do not reuse code from the 1% Club site or the Asian Mum game.
- Do not spend money. No paid trial, no paid deploy.
