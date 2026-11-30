# Requirements: Focus Familiar

Kiroween 2026 entry, Costume Contest category. A focus timer web app
with a ghost companion whose costume shows the session mode at a glance.

## User stories

### 1. Focus timer
- WHEN the user opens the app, THE SYSTEM SHALL show a timer set to the
  60 minute focus preset, with the Witch ghost on screen.
- WHEN the user picks a preset, THE SYSTEM SHALL set the focus and break
  lengths to that preset and reset the timer to focus mode.
- WHEN the user presses Start, THE SYSTEM SHALL count down once per
  second and show the remaining time as MM:SS in the page and the tab title.
- WHEN the user presses Pause, THE SYSTEM SHALL stop the countdown and
  keep the remaining time. WHEN the user presses Resume, THE SYSTEM SHALL
  continue from the remaining time.
- WHEN the user presses Reset, THE SYSTEM SHALL stop the timer and return
  to the start of the current focus length.

### 2. Presets
- THE SYSTEM SHALL offer presets 60/10 (Study with Sherry), 25/5
  (Classic), and 50/10 (Deep work).
- THE SYSTEM SHALL offer custom focus and break lengths from 1 minute up.

### 3. Session flow
- WHEN a focus session ends, THE SYSTEM SHALL play a chime (unless muted),
  award 1 treat, record the session, and start the break timer.
- WHEN a break ends, THE SYSTEM SHALL play a chime and return to focus mode.
- THE SYSTEM SHALL show the current round number.

### 4. Ghost costumes
- WHEN the mode is focus, THE SYSTEM SHALL show the Witch costume,
  except late at night (9 PM to 5 AM) when it SHALL show the Vampire.
- WHEN the mode is break, THE SYSTEM SHALL show the Pumpkin costume.
- THE SYSTEM SHALL offer Pirate (3 treats), Chef (5 treats), and Wizard
  (8 treats) as unlockable costumes in the wardrobe.
- WHEN the user unlocks a costume, THE SYSTEM SHALL deduct its treat cost
  and let the user wear it.
- WHEN the user picks Auto in the wardrobe, THE SYSTEM SHALL return to
  mode-based costumes.

### 5. Stats and streaks
- THE SYSTEM SHALL show sessions today, focus minutes today, total focus
  minutes, current day streak, and treat balance.
- THE SYSTEM SHALL show a 28 day grid where each filled cell is a day
  with at least one completed focus session.
- THE SYSTEM SHALL persist all stats in localStorage so a reload keeps them.

### 6. Sound
- THE SYSTEM SHALL display all interface text in English only. The language toggle was removed at Sherry's request.
- THE SYSTEM SHALL offer a sound on/off toggle for the end chime.

### 7. Constraints
- THE SYSTEM SHALL work with no backend, no sign-in, and no accounts.
- THE SYSTEM SHALL NOT use em dashes in any user-facing text.
- THE SYSTEM SHALL display the public name "Sherry Rukawa".
