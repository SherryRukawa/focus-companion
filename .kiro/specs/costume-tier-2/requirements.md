# Costume Tier 2: requirements

Kiroween 2026, Costume Contest. Follow-up spec to `focus-familiar`, written
after the judge-style review on Nov 26, 2026 rated the entry 29/50. The
review found the reward loop runs dry after eight sessions (Wizard, the
most expensive costume, costs 8 treats), the wardrobe sells costumes by
text name alone with no preview, and costumes never change what the app
does. This spec fixes all three. It is a task spec for a real Kiro agent
session to implement, and the session gets logged in `KIRO_USAGE.md`
with its credit cost when it runs.

## Requirement 1: Second unlock tier

**User Story:** As a returning user, I want costumes that take longer to
earn, so I keep coming back after the first week.

### Acceptance Criteria

1. WHEN the user has earned treats, THE SYSTEM SHALL offer three new
   seasonal costumes: Santa at 15 treats, Snowman at 25 treats, and
   Reindeer at 40 treats.
2. WHEN a new costume is unlocked, THE SYSTEM SHALL persist it in
   localStorage alongside the existing unlocks, using the same schema.
3. WHEN the user has fewer treats than a costume costs, THE SYSTEM SHALL
   show the costume as locked with its cost, and SHALL NOT allow
   selecting it.
4. WHEN the user unlocks a tier 2 costume, THE SYSTEM SHALL deduct the
   cost from the treat balance, the same way tier 1 unlocks already do.
5. WHEN the app loads with an older save, THE SYSTEM SHALL keep the
   existing treats, unlocks, and selected costume unchanged, and SHALL
   add the three new costumes as locked.

## Requirement 2: Wardrobe previews

**User Story:** As a user browsing the wardrobe, I want to see what each
costume looks like on the ghost, so I know what I am saving treats for.

### Acceptance Criteria

1. WHEN the wardrobe renders, THE SYSTEM SHALL show a live miniature
   Ghost preview inside every costume card, wearing that costume.
2. WHEN a costume is locked, THE SYSTEM SHALL show its preview dimmed,
   with its treat cost visible on the card.
3. WHEN a costume is unlocked, THE SYSTEM SHALL show its preview at full
   brightness, with its English name.
4. (Removed Nov 29: the language-switch rule is obsolete. The app is
   English only since the Nov 29 redesign; there is no language toggle.)

## Requirement 3: Costumes with functions

**User Story:** As a user who earned a costume, I want wearing it to do
something, so the costume is more than a picture.

### Acceptance Criteria

1. WHEN the user wears the Wizard costume during a focus session, THE
   SYSTEM SHALL offer one 5-minute extension, usable once per session,
   and SHALL add 5 minutes to the remaining time when used.
2. WHEN the extension has been used in the current session, THE SYSTEM
   SHALL hide or disable the extension control until the next session.
3. WHEN the user wears the Wizard costume during a break, THE SYSTEM
   SHALL NOT offer the extension.
4. WHEN the user wears the Vampire costume and the local time is 9 PM
   or later (or before 5 AM), THE SYSTEM SHALL dim the interface further
   than the normal late-night styling, and SHALL restore normal styling
   when the costume is changed or the time window ends.
5. WHEN any other costume is worn, THE SYSTEM SHALL NOT change timer or
   styling behaviour.

## Requirement 4: No regressions

**User Story:** As the developer, I want the new tier to leave the
existing app intact, so the shipped entry keeps working.

### Acceptance Criteria

1. WHEN the build runs, THE SYSTEM SHALL pass `npm run build` with no
   type errors.
2. WHEN the store tests run, THE SYSTEM SHALL pass all existing tests,
   plus new tests covering tier 2 unlock costs, the Wizard extension
   once-per-session rule, and the Vampire dim window.
3. WHEN the user-facing text changes, THE SYSTEM SHALL keep it English
   only (no Chinese strings), and SHALL NOT introduce em dashes in any
   user-facing string.
4. WHEN the app is used in reduced-motion mode, THE SYSTEM SHALL keep
   respecting it, and the new previews SHALL NOT animate.
