# Kudos

**Race weekend planning for athletes travelling solo.** Kudos helps marathon runners and HYROX athletes find a session that fits their race, meet someone before arriving and reconnect at a future event.

[**Try the live demo**](https://yirangong.github.io/PIE_kudo/) · [Watch the 91-second walkthrough](https://yirangong.github.io/PIE_kudo/demo/Kudos-Weekend.mp4) · [Read the validation plan](KUDOS-MVP-VALIDATION.md) · [Download the offline demo](https://github.com/yirangong/PIE_kudo/releases/tag/v1.0.0)

<p>
  <img src="docs/screenshots/ask.jpg" width="31%" alt="Ask Kudos suggests planning a weekend around Sofia’s London Marathon finish time">
  <img src="docs/screenshots/review.jpg" width="31%" alt="Review shows a proposed Friday reservation and a separate Monday waitlist request before approval">
  <img src="docs/screenshots/after.jpg" width="31%" alt="After the London shakeout, Sofia sees that Priya is racing in Berlin too">
</p>

## Try Sofia’s weekend

Sofia is visiting London alone. She wants to meet other runners while keeping enough energy for Sunday’s marathon.

1. Choose **Try the Sofia & Priya demo**. Open **Ask Kudos** and tap **Plan my weekend**.
2. Scroll to Sunday coffee. Tap **Amara from Copenhagen is going** to see where they met, then close her profile.
3. Type **I’ll finish closer to 4:30 and Saturday I’d rather stay in.** Friday’s run still fits. Saturday dinner drops out and Sunday coffee starts too early.
4. Choose **Yes please**, then **Review plan**. Check the Friday spot and Monday waitlist before approving. Existing reservations require separate cancellation.
5. Return to **Weekend**, tap Priya and choose **Meet Priya before the run**. Send the invitation, switch to Priya’s view and accept. Return to Sofia and choose **Demo · After the shakeout** to see their shared history in **People**.

[Reset the demo](https://yirangong.github.io/PIE_kudo/?reset=1) to try **HYROX London** through **Get started**. Choose Shoreditch to find a Friday primer and the Sunday recovery waitlist. Resetting clears saved demo activity in this browser.

## What the prototype tests

Can a race-specific planner help solo athletes make a feasible plan? Does meeting before a group run lead to a second activity together?

The planner checks race timing, effort, pace, walking distance and availability against fictional London events. Ask Kudos uses local rules for supported requests. The athlete reviews changes before saving them. Both sides of invitations, attendance and RSVPs run in one browser. No real messages or bookings leave the app.

The [research plan](KUDOS-MVP-VALIDATION.md#6-experiment-sequence) starts with usability sessions, then compares Ask Kudos with manual browsing and athletes’ usual tools. A proposed field pilot would track the share of first-time attendees who complete a second activity within 30 days with someone they met through Kudos. **No participant or pilot results are reported yet.**

## Run locally

Use Node.js 22 and npm. No API keys or backend are required.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suites for planning, matching, rosters, shared history, fixtures and RSVPs |
| `npm run build` | Type-check and build the static site in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run demo` | Build a standalone `dist/Kudos-demo.html` with Python 3 and fallback fonts |

Open the standalone HTML in a desktop browser. Use **Shift+D** for demo controls. The app stores state locally under `kudos:v1`. Starting a new chat keeps saved plans and connections.

## Explore the project

- [Product brief](docs/product/brief.md) and [prototype specification](docs/product/prototype-spec.md) describe the original scope.
- [Planning logic](src/agent/planner.ts), [event matching](src/agent/match.ts) and [state management](src/state/store.tsx) power the React and TypeScript prototype.
- [Brand system](docs/brand/README.md) and [demo data](docs/product/seed-data.json) document the design and fictional scenarios.
- [GitHub Actions](.github/workflows/deploy.yml) runs tests and publishes the Vite build to GitHub Pages on pushes to `main`.

Created by [Yiran Gong](https://github.com/yirangong) for COMS 4460 (PIE).
