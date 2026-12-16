# Kudos | MVP assessment

16 December 2026 · Yiran Gong · COMS 4460 (PIE) · [GitHub main at review](https://github.com/yirangong/PIE_kudo/tree/4c6b6526b075bbdc3f2b3706d8328268afdb03f5)

**Keep the existing London prototype. The next question is whether athletes who meet through Kudos choose to make another plan together.** The current demo shows that possibility beautifully through Sofia and Priya. A tester can play both roles, mark the run attended and see Berlin suggested. Those actions cannot establish whether two independent athletes would show up, feel welcome or return.

This assessment combines the founder’s December product notes, the [product brief](docs/product/brief.md), the [prototype spec](docs/product/prototype-spec.md) and the implementation at the commit above. Recommendations below are proposals. The existing spec and [brand rules](docs/brand/README.md) remain authoritative. Evidence comes from source review, matching the app data against the [seed](docs/product/seed-data.json) and 14 passing automated tests across matching and the athlete roster. Screen behavior was not independently tested in a browser.

## What the product needs to prove

Solo marathon and HYROX travelers arrive in unfamiliar cities with a fixed start time, limited energy and little social context. Eventbrite, Meetup, Strava clubs, Facebook groups and local pages leave them to judge pace, coordinate with strangers and work out whether anyone expects them. A useful recommendation answers three questions. Can I fit this around my race? Will I be comfortable arriving alone? Who will be there when I arrive?

Kudos brings those decisions together in a small, host-backed plan. The athlete retains control over every booking, invitation and connection. Race history and relationships should travel with the athlete. A second plan could be coffee after the finish, a workout back home, an invitation from someone they met or a shakeout at another race. Sharing local experiences is another possible reason to return. The MVP tests whether athletes want a dedicated race community enough to use it again.

## What already exists

| Athlete experience | Evidence in the prototype | What remains unproven |
| --- | --- | --- |
| Set up a weekend | [Onboarding](src/screens/Onboarding.tsx) offers London Marathon and HYROX London, race details, neighborhood, easy pace, activity interests and social preference. | Race commitments come from fixtures. An individual wave time or personal availability can differ. |
| Choose a plan | [Weekend](src/screens/RaceHome.tsx), [Explore](src/screens/Explore.tsx) and the [proposal sheet](src/components/ProposalSheet.tsx) combine a countdown, grouped itinerary, filters, up to two explained suggestions and optional feedback on time, pace, distance or vibe. | Whether the alternatives actually resolve a traveler's objection, especially with sparse listings. |
| Commit and show up | [Event detail](src/screens/EventDetail.tsx) shows host, meeting details, group and activity information. Explicit actions produce confirmed or waitlisted states. Calendar file export works locally. Weekend simulates a day-before reminder. | Shared capacity, actual host acknowledgment, schedule changes and attendance. A local confirmation reserves no real place. |
| Meet someone | [Weekend crowd](src/components/WeekendCrowd.tsx), [athlete board](src/components/AthleteBoard.tsx) and [runner views](src/screens/Runners.tsx) extend the original spec with pre-event discovery, an invitation and Priya’s response. | Both roles share one browser. Acceptance by another person remains untested. |
| Stay connected | [People](src/screens/People.tsx) uses attended events, Keep in touch and a shared upcoming race to suggest Berlin. | Berlin is a shared ID in the seed. There is no selectable Berlin weekend or observed return visit. |
| See the host perspective | The stretch [Northside dashboard](src/screens/Host.tsx) already shows event counts, a roster, waitlist and sample feedback. | The 4.8 score and quotes are fictional. A self-service host product remains outside the MVP. |

**Reference case.** Sofia visits from Lisbon, stays in Marylebone and prefers a small group, a shakeout and coffee. Her easy pace is 6:15/km, distinct from her 5:40 goal pace. Maya’s Northside group meets at Hanover Gate, Regent’s Park, a 10-minute walk away. Friday’s 07:30–08:15 no-drop 3 km run finishes before bib pickup opens at 10:00. Four of eight participants are racing solo, with capacity for 15. This detail makes it easier to imagine arriving alone. Tidewater samples and an optional discount are incidental. Sunday coffee at 15:30 gives the group a second opportunity to meet before Berlin.

**Current matching behavior.** The [matcher](src/agent/match.ts) filters by race, declines, capacity and weekend window (three days before through one day after). It allows a full event with a waitlist. It excludes pre-finish race-day workouts and rejects runs over 5 km or workout-format sessions in the prior two days, including the hard tempo fixture. Runs need pace overlap within ±30 seconds/km or a no-drop policy. The usual walking limit is 20 minutes. Each matching tag adds two points, group-size fit adds one and a commitment overlap costs three. Decline feedback adjusts the results. Earlier events win ties. The [store](src/state/store.tsx) persists the simulation locally. No live model, booking service or push delivery is needed to test this interaction.

## Recommended priorities

### 1. Make the next recommendation trustworthy before more usability sessions

- **Show only actionable alternatives.** The store ranks two events before Weekend removes saved ones from its fresh count. The matcher does not receive the demo clock. A saved or past event can occupy a slot. Assess success by saving both leading plans and advancing time. Any remaining eligible future option should surface, with waitlist status explicit. When none qualifies, explain why and offer a relevant adjustment or Explore.
- **Resolve schedule ambiguity.** The spec describes a penalty for fixed conflicts. The code penalizes flexible expo hours too, and a penalty can still leave an impossible plan visible. Recommended product decision: exclude unavoidable overlaps with the athlete’s race or wave, treat flexible pickup as movable and allow the athlete to correct their availability. Test a social event during the race and a run that leaves time for pickup. This would tighten the current spec.
- **Make the RSVP promise accurate.** The proposal and detail screens quote a cancellation deadline without a corresponding withdrawal action. Either remove that promise for the demo or let athletes cancel and leave a waitlist. A cancelled plan should stop generating reminders and disappear from the confirmed host count. A waitlisted athlete should never be counted as confirmed.

### 2. Give HYROX a credible independent test

The only HYROX listing is Dee’s light primer at Ironworks. It is 30 minutes from default Marylebone and 10 from Shoreditch. Only one of four seeded neighborhoods qualifies. The London Marathon board is race-specific, and the seeded social connections belong to marathon events. The running pace question and “run with again” wording also assume a runner.

Use Shoreditch to test a successful match and Marylebone to test honest recovery from no match. Prioritize wave time, session intensity and social comfort for HYROX. Propose a second host-confirmed social option and a relevant attendee scenario before the HYROX pilot. Keep the walk limit intact. A useful result lets someone find a light session or social around their wave and recognize whom to meet without relying on Sofia’s marathon story.

### 3. Test the community hypothesis with one small follow-up

After a confirmed activity ends, ask whether the athlete attended, whether they felt welcome arriving alone and whether the pace or intensity matched expectations. Allow skipping. Keep the existing connection choice voluntary. Offer a concrete second plan with someone they chose, such as Sunday coffee. Distinguish an invitation sent, an independent acceptance and a second attendance. Never infer consent from sharing an event.

For the next race, let a returning athlete select a new weekend while retaining prior connections and history. Reconfirm current preferences. Show shared plans only when relevant. A Berlin prompt click is a signal of interest. A separate visit and RSVP for another race is stronger evidence. Test this manually with a returning cohort before investing in a persistent social network.

### 4. Run one real weekend with manual coordination

Recruit one organizer or local distribution partner and 5–10 hosts before opening a city. Run clubs, gyms, studios and cafés provide listings, capacity, a named contact and a meeting point. Kudos coordinates discovery and RSVPs. Hosts run the activities. Start with a signup form, host-maintained list, reminders and a person responsible for changes. Confirm a place only after the host has capacity. Distribute the guide through gym emails, hotel welcomes, clubs, local social channels and organizer emails or apps. Test an official guide link as distribution expands.

Keep real pilot records separate from the demo. Manual coordination is enough to learn where athletes lose time or fail to follow through. Defer real authentication in the class demo, payment processing, maps, chat, live model calls, booking integrations, push infrastructure, sponsor portals and expansion of the host dashboard.

## Evidence to collect

These are proposed measures, with no assumed results or targets. Separate usability sessions, pilot records and fictional demo actions. Count unique athletes unless the unit below is a reservation.

| Question | Measure |
| --- | --- |
| Does the guide attract racers? | Unique signups by partner and race. Report signup conversion when unique guide visits are available. |
| Do recommendations lead to plans? | Athletes with a confirmed RSVP divided by onboarded athletes. Track no-match sessions, decline reasons and waitlists separately. |
| Do people show up? | Host-verified check-ins divided by confirmed reservations at event start. Report cancellations and no-shows separately. |
| Did the experience fit? | Report welcome and pace or intensity responses alongside response counts and total attendees. Ask how long planning took and what still required coordination. |
| Did a connection lead somewhere? | Among attendees, count voluntary connections, accepted invitations and second activities attended. Separate same-weekend and home-city follow-ups. |
| Does the community travel? | Among prior attendees known to have reached another eligible race weekend, measure distinct returns and new confirmed RSVPs separately. Report the observation period and cohort size. Athletes without another opportunity remain unobserved. |

If signups are strong but attendance is weak, investigate logistics and host reliability. If attendance is strong but few people reconnect, test the invitation and timing before adding more discovery features. Repeated attendance, newcomer feedback, host reliability and reconnection patterns are the proposed long-term matching advantage.

## Founder’s proposed 2027 rollout and business assumptions

The notes leave pilot selection open in the summary and name candidate races in the roadmap. Treat these as planning dates pending organizer and host confirmation. London remains the demo setting. Boston and New York test the two sports sequentially.

| Period | Intended milestone |
| --- | --- |
| Jan–Mar | Prepare profiles, guide and RSVPs for real use. Recruit 5–10 Boston hosts and one local partner. |
| 19 Apr | Boston Marathon pilot with shakeouts and post-race meetups. Measure signups, attendance and welcome. |
| 27 May–7 Jun | HYROX New York pilot with gym warm-ups and socials. Apply Boston findings to approval-based bookings and reminders. |
| Jul–Sep | Prioritize live availability, personalized recommendations, calendar reminders and group coordination based on demonstrated friction. |
| Oct–Dec | Test commissions, subscriptions, a first sponsor and an official organizer guide. |

Athletes and hosts can join free. Core discovery, matching and RSVPs remain free for athletes. Proposed pricing is $10/month for premium athletes, 15% commission on paid bookings or $19/month for hosts, $1,000 per local sponsored event and $5,000 per elite-athlete race-week content campaign. Potential sponsor reporting covers attendance, samples and code redemptions. The relationship between the host subscription and commission needs confirmation before pricing is published.

**Evidence limits.** The founder’s notes cite 1.7M+ HYROX participants in 2025/26, 1.13M London Marathon ballot applications for 2026 (up 36%) and 17.2% returning to the same race and distance from 2024 to 2025, attributed to RunSignup’s 2025 Race Trends Report. These figures were not independently verified. Same-event retention alone cannot establish how many athletes traveled, raced elsewhere or wanted companionship. No athlete interview results or pilot outcomes were supplied.
