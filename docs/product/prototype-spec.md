# Kudos prototype: build spec

The goal is a clickable, good-looking prototype that tells Sofia's story end to end, for a class demo and user testing. It's a front-end prototype: no real backend, no real bookings, no real LLM calls. The agent is simulated with deterministic matching logic and scripted copy, so the demo is reliable.

Read `docs/brand/README.md` before writing any UI. Every visual decision comes from there.

## Stack

- **Vite + React 18 + TypeScript.** Use npm.
- **Styling:** plain CSS. Import `docs/brand/tokens.css` and `docs/brand/components.css` (copy them into `src/styles/` at setup; the files in `docs/brand/` stay the source of truth), then add CSS Modules for screen layout. Don't add Tailwind, shadcn/ui, MUI, Chakra or any component library: their defaults are what make a UI look AI-generated.
- **Routing:** `react-router-dom`.
- **State:** React context plus `localStorage` (key `kudos:v1`), so the demo survives a refresh. Include a hidden "Reset demo" control (long-press the wordmark, or `?reset=1`).
- **Icons:** `@phosphor-icons/react`, Light weight only, used sparingly.
- **Data:** `docs/product/seed-data.json`, copied to `src/data/seed.json`.
- Show the app in a 390 × 844 phone frame centered on desktop, edge to edge on a real phone. The host dashboard (stretch goal) is full-width desktop.

## Screens and flow

Build in this order. Each screen should be demo-able before you start the next.

### 1. Welcome

- Bone screen with the wordmark at the top, then the `display` line "Race solo. *Not alone.*", one `body` sentence, and a lane-blue GET STARTED bar fixed to the bottom.
- Space for one full-bleed 4:5 photo (placeholder until real photos are added, see Photos).

### 2. Onboarding (three short steps with a hairline progress bar of three segments)

1. **Your race.** Pick from the seeded races (London Marathon, HYROX London) in a lane-numbered list, then confirm the race day.
2. **Where you're staying.** Pick a neighborhood from a list (seeded areas with walking-time data). No map needed.
3. **Your pace and what you're up for.** A pace stepper (`stat` numerals, ±0:15 /km) and multi-select tags: SHAKEOUT, WARM-UP, CARB-LOAD DINNER, COFFEE AFTER, RECOVERY, plus a "social energy" choice: *Small group*, *Happy to chat*, *Quiet company*.

Defaults are pre-filled with Sofia's profile so the demo can be clicked straight through.

### 3. Race home

- `label` kicker `LONDON MARATHON — SUN 25 APR`, the race name in `display`, a countdown in `stat` (days and hours).
- An agent entry row on `lane-soft`: the lane mark, "Kudos found 2 plans for your weekend" and REVIEW.
- A lane list (`kd-lanes`) of the athlete's plans, grouped under `label` headers BEFORE THE RACE, RACE DAY and AFTER THE FINISH, each with a hairline. It's empty until something is confirmed, with a one-line empty state in `quote`.
- Bottom tabs, all in `label` text with the active tab underlined in lane blue: WEEKEND, EXPLORE, PEOPLE.

### 4. Agent proposal sheet (the core moment)

- Slides up over the race home (200ms ease-out). It uses the AgentProposal component: "Kudos found a fit", a title, a "why it fits" sentence generated from the match reasons (see Matching), fact rows (When, Where, Group), SAVE MY SPOT and NOT THIS ONE, and fine print.
- Show at most 2 proposals, swipeable or paged with `01 / 02`.
- **SAVE MY SPOT** shows a 600ms "Saving…" state (simulated), then the finish-line animation: a hairline draws left to right, then a CONFIRMED tag appears. The plan joins the race home list, and a reminder card is queued.
- **NOT THIS ONE** asks one optional question, "What was off?" (TIME, PACE, DISTANCE, VIBE). The answer updates preferences and the next proposal reflects it ("Kudos moved this later, after bib pickup").
- The agent never confirms anything without the tap. That's a product principle, not a detail.

### 5. Event detail (profile style)

- A full-bleed 4:5 photo, kicker, `headline` title with an italic turn, a hairline, a stats row (distance, pace, going), two or three host prompts in `quote` ("*The pace:* …", "*Who comes:* …", "*After:* …"), host row (avatar, name and org), and a sponsor line if sponsored ("Samples from Tidewater Hydration after the run").
- Bottom bar: SAVE MY SPOT (or CONFIRMED with an "Add to calendar" text button).
- From the race home or Explore.

### 6. Reminder (the day before)

- A simulated push-style card at the top of the race home: "Tomorrow 07:30 — Maya meets you at Hanover Gate." A DEMO: SKIP TO TOMORROW control in the reset menu triggers it.

### 7. People (stay connected)

- After an event is marked attended (demo control), the PEOPLE tab lists who you ran with (round avatars, first names, home cities) and asks "Who would you run with again?" with a KEEP IN TOUCH toggle per person.
- One prompt card: "Priya is racing Berlin too. Plan a shakeout together?" This is the "what brings people back" loop.

### 8. Explore

- Every seeded event for the race weekend in the lane list, filterable by the same tags. Tapping a row opens event detail.

### Stretch: host dashboard (desktop, `/host`)

- Northside Run Studio's view: a table of its events (date, capacity, confirmed, waitlist), one event's RSVP list, and a feedback summary ("felt welcome": 4.8 / 5, with quotes in `quote`). Lane blue only on PUBLISH EVENT.

### Out of scope

Real auth, payments, maps, chat or messaging, a real LLM or booking API, the brand sponsor portal, and push notifications.

## Matching (the simulated agent)

Put this in `src/agent/match.ts` as a pure function with unit tests (Vitest).

```
match(profile, events, raceDay, declined) -> Proposal[]   // max 2
```

- **Eligible:** the event isn't declined and isn't full, unless it has a waitlist.
- **Timing:** classify each event relative to `raceDay` as `pre` (1–3 days before), `race-day` or `post` (race day after the finish, or the day after). Never propose anything harder than a 5 km easy run in the 2 days before the race. Never propose any workout on race morning.
- **Pace fit:** the event's pace range contains the athlete's easy pace ±0:30 /km, or the event is `noDrop`.
- **Distance:** walking time from the athlete's area to the meeting point is 20 minutes or less (from `areas[].walkMinutes` in the seed).
- **Preferences:** score +2 for each of the athlete's tags matched, +1 for a matching social size, -3 if it clashes with a fixed race commitment (bib pickup window, race start).
- Return the top 2 by score with `reasons: string[]`, then turn those into the one-sentence "why it fits" in the brand voice (for example "Fits before bib pickup, at your easy pace, 10 minutes from your hotel.").

## Content rules (summary of the brand, enforced in review)

- Copy follows `docs/brand/voice.md`. The agent is "Kudos", never "AI" or "I". Buttons say exactly what happens. Use 24-hour times with leading zeros and numerals everywhere. No emoji, and no exclamation marks except the post-race "Kudos!"
- Every color, font size, space and radius comes from a token. Hard-coded hex values or px sizes outside `tokens.css` are bugs, except 1px hairlines.
- Square corners everywhere except avatars. One lane-blue element per screen. No shadows, gradients or blur.

## Photos

There are no photos in the repo yet. Until real ones are added to `public/photos/` (listed by filename in the seed's `photo` fields), render the photo slot as a `rule-soft` block with a `label` reading PHOTO — 4:5. Never generate AI images of people or pull random stock imagery.

## Accessibility

- Text contrast is already handled by the tokens; don't introduce new color pairs.
- Every interactive element is reachable by keyboard and shows the `focus-ring`.
- Sheets trap focus and close on Escape; return focus to the trigger.
- Respect `prefers-reduced-motion`: replace slides and the finish-line draw with fades.
- Status is always a word (CONFIRMED, WAITLIST, CANCELLED), never color alone.

## Done means

- [ ] `npm install && npm run dev` runs; `npm run build` and `npm test` pass.
- [ ] Sofia's story can be clicked through in under 2 minutes: welcome → onboarding (defaults) → race home → proposal → SAVE MY SPOT → confirmed on race home → reminder → people → "plan Berlin together?".
- [ ] NOT THIS ONE changes the next proposal.
- [ ] Both themes work (follow `prefers-color-scheme`, plus a toggle in the reset menu).
- [ ] The brand don'ts checklist in `docs/brand/in-use.md` passes on every screen.
- [ ] The README says how to run the app and reset the demo.
