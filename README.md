# Kudos

**Race solo. Not alone.** Kudos helps solo marathon and HYROX athletes build community through workouts on race weekend. You tell Kudos when you race, your pace and what you're up for; it finds a shakeout, warm-up or post-race coffee with other solo athletes nearby, and books it when you say yes.

This is the prototype for COMS 4460 (PIE), by Yiran Gong.

## Repository guide

| Path | Purpose |
|---|---|
| [Product brief](docs/product/brief.md) and [prototype spec](docs/product/prototype-spec.md) | Sofia’s story and the original class scope |
| [MVP and validation guide](KUDOS-MVP-VALIDATION.md) | Current features, demo scenarios, roadmap, proposed experiments and metrics |
| [Earlier MVP assessment](MVP-ASSESSMENT.md) | Review of revision `4c6b652`, proposed pilot and business assumptions |
| [Demo video brief](docs/production/demo-videos.md) | Four shot lists, captions, timing, export and review instructions |
| [Brand system](docs/brand/README.md) | Tokens, components, typography and voice |
| [Demo data](docs/product/seed-data.json) | Canonical fixtures. Keep `src/data/seed.json` in sync |
| `src/agent/` and `src/state/` | Matching, dates, local storage and RSVP transitions |
| `src/screens/`, `src/components/`, `src/styles/` | Routes, reusable controls and shared styles |
| `src/data/` | Typed fixtures and simulated athlete rosters |
| `public/` and `scripts/` | Static assets and build utilities |
| [Agent instructions](CLAUDE.md) | Project conventions for contributors |

## Running the app

```bash
npm ci
npm run dev
```

Run `npm test` for matching, roster, seed and RSVP checks. Run `npm run build` for the static site in `dist/` and `npm run preview` to review it locally. Keep recordings in `artifacts/demo-videos/` so rebuilds leave them intact.

## Ask Kudos demo

1. Start the Sofia & Priya demo. Tap the orange **Ask Kudos** character, then **Plan my weekend**.
2. Open Amara’s name on Sunday coffee to see the Copenhagen connection. Close the profile.
3. Type “I’ll finish closer to 4:30 and Saturday I’d rather stay in.” Friday stays. Pasta and coffee drop out of the draft. Monday recovery is waitlist only.
4. Say “Yes please” to include the waitlist. **Review plan** shows the proposed finish time, prices and RSVP types. Confirm to update Weekend. Existing bookings need separate cancellation through their event pages.

The local demo interprets requests about supported activities, arrival days, finish times, hotel areas, walking limits, group size, cost and shared connections. It uses the simulated schedule and saves chat history per race in this browser. No external chat service is used. New chat clears the conversation and keeps the athlete’s saved plans and crew.

## Demo script (under 2 minutes)

1. Welcome: GET STARTED. Onboarding is pre-filled with Sofia's profile, so tap through all three steps.
2. Race home: tap "Kudos found 2 plans", then SAVE MY SPOT on the shakeout. Watch the finish line draw.
3. Choose **Next plan** to see coffee. Save it and choose **Next plan** again to see pasta night. Close the sheet.
4. Demo controls: "Skip to the day before" shows tomorrow's reminder from Maya.
5. Demo controls: "Mark the shakeout attended", then PEOPLE: keep in touch, and ASK PRIYA about Berlin.

## London community demo

1. Start the Sofia and Priya demo. On Weekend, open James Chen. He trains for HYROX in London and is cheering at the marathon.
2. Choose **Invite James to coffee**. Reply as James in the simulation. Close his profile and reopen **Coffee with James** on Weekend. The invitation and the café RSVP are separate.
3. Open **See all athletes**. Combine **London locals** and **HYROX**, then switch to **Racing with you**. Amara competes in both sports.
4. Reset and choose HYROX London. Open Mia, a visiting singles athlete, or Ade, a local runner. Explore coffee and recovery to see who’s going that weekend.

The two weekends have separate dates and rosters. All invitations, replies and bookings stay in the current browser.

## Demo controls and reset

- Open them with the "Demo controls" link under the phone frame, by holding the wordmark, or with Shift+D.
- They skip to the day before your first plan, mark a plan attended, switch Light / Night and reset the demo.
- Add `?reset=1` to the URL to start over. State lives in `localStorage` under `kudos:v1`.

## Recommendations and RSVPs

- For London Marathon, use Marylebone. Save the shakeout and coffee, then choose **Next plan** to see more suggestions.
- For HYROX London, use Shoreditch. Save the primer and join the recovery waitlist. Marylebone is closer to coffee.
- On either weekend, open **Edit race times** or **Edit wave times**. A 16:30 finish conflicts with afternoon coffee. Existing RSVPs stay visible with a warning.
- Open a saved event to cancel or leave its waitlist before it starts. Explore lets you rebook. Calendar files already downloaded are separate.
- Shift+D opens the demo controls. The host dashboard is closed for this demo.

Welcome and event pages use the race dates and activity details directly, without photo placeholders.

## Deploying

`.github/workflows/deploy.yml` builds, tests and publishes to GitHub Pages on every push to `main`. Turn it on once in the repo: Settings → Pages → Source: GitHub Actions.

## Share the simulated weekend

Run `npm run demo` with Python 3 installed. This rebuilds the site and packages a single file with fallback fonts. Send the resulting
`dist/Kudos-demo.html` to a viewer. Open it in a desktop browser and choose
**Try the Sofia & Priya demo**. On Weekend, tap Priya in the crowd, open Friday’s
shakeout, and save a spot. Choose **Meet Priya before the run**, send the
invitation, and use **View as Priya** to accept. Return to Sofia and choose
**Demo · After the shakeout** to see Weekend after they meet. Open People to
keep in touch, plan Berlin, or browse the full athlete board. Both roles share
this browser's demo state.

For self-hosting, serve the contents of dist from a static web server.
For example, `python3 -m http.server 8080 --directory dist` serves the build
on the host's port 8080. Viewers only need access to the served site.
