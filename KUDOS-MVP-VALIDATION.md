---
document_id: kudos-mvp-validation
version: 1
as_of: "2026-12-16"
implementation_revision: "e1baee2"
product: Kudos
scope: "COMS 4460 PIE athlete prototype"
document_type: "implementation snapshot and proposed research plan"
validation_status: "No participant or pilot results supplied"
north_star: M11
first_study: V01
---

# Kudos MVP and product validation guide

**Your race-weekend crew, wherever you land.**

Kudos helps solo marathon and HYROX athletes find people to train and spend time with when they travel to race. The product hypothesis is that race-specific planning makes the first visit useful and relationships formed through shared activities give athletes a reason to return.

**Central research question** — Will solo athletes use Kudos to make plans with people they would otherwise never meet, and will they choose to meet again?

## How to use this file

- For current behavior, read F01–F12. For a walkthrough, use U01–U05 and S01–S10. For proposed work, read P0–P2. For research, use T01–T12, V01–V04 and M01–M12.
- IDs are stable references. Link new evidence to an ID and record the date, sample, prototype revision and limitations. Keep proposed targets separate from observed results.
- This file describes the local revision above. It does not change the [prototype specification](docs/product/prototype-spec.md), [product brief](docs/product/brief.md), [brand rules](docs/brand/README.md) or [repository instructions](CLAUDE.md). Check the current revision before relying on a status.
- **Implemented** means the behavior runs in the browser. **Simulated** means a fixture, scripted response, local state or demo control stands in for a real person or service. **Partial** means only part of the intended outcome is available. **Proposed** means future work. None of these labels establishes product demand.
- All athlete and event examples are fictional. The host dashboard is intentionally closed. No participant outcomes are recorded here.

## 1. Main value delivered by the MVP

| Promise | Athlete need | Product mechanism | Evidence still needed |
|---|---|---|---|
| Plan my weekend | Coordinate arrival, training, bib pickup, meals and recovery | Ask Kudos builds and revises a schedule around race constraints | Faster planning with equally feasible choices |
| Find my people | Feel comfortable arriving alone | Show attendees, pace and solo status, then offer a specific introduction | Independent acceptance, attendance and reported comfort |
| Remember my crew | Keep a relationship alive across cities | Recall shared events and surface a relevant opportunity to reconnect | A second shared activity and a later race visit |

### Current functionality

| ID | Feature | What the athlete can do and why it matters | Status and boundary | Source |
|---|---|---|---|---|
| F01 | Personalization | Choose race, hotel area, pace, interests and social preferences. Edit race or wave times to improve relevance. | Implemented with a seeded Sofia profile. No independent accounts. | [Onboarding](src/screens/Onboarding.tsx), [race times](src/components/RaceTimes.tsx) |
| F02 | Ask Kudos | Type a request, tap prompts, see the orange character and planning progress, then continue a conversation. | Simulated with local rules and timed progress. Language coverage is bounded. | [Chat](src/screens/AskKudos.tsx), [planner](src/agent/planner.ts) |
| F03 | Weekend itinerary | Review up to three suggested events, at most one per day, with timing, prices, walking estimates and familiar faces. | Implemented against seeded inventory. The separate quick recommendation flow returns up to two options. | [Planner](src/agent/planner.ts), [matcher](src/agent/match.ts) |
| F04 | Replanning | Change a finish time, area, day off, activity, group preference or budget. Review what stays and what drops. | Implemented for supported phrases. Draft edits require approval. Saved RSVPs stay in place even when flagged. | [Planning tests](src/agent/planner.test.ts) |
| F05 | Discovery | Browse by date and activity, inspect a recommendation, decline it and optionally explain why. Matching checks timing, pace, effort, capacity and walking distance. | Implemented. Standard walking limit is 20 minutes. A local estimate replaces routing. | [Explore](src/screens/Explore.tsx), [recommendations](src/components/ProposalSheet.tsx) |
| F06 | Booking and coordination | Select spots, opt into waitlists, review approvals, cancel eligible plans, leave a waitlist and download a calendar file. | Local simulation. No shared capacity, host confirmation, payment or live calendar sync. | [RSVP state](src/state/store.tsx), [event details](src/screens/EventDetail.tsx) |
| F07 | Athlete discovery | Browse the weekend crowd and filter by event, sport, locals, fellow racers or solo status. Inspect a profile before deciding. | Implemented with synthetic rosters. | [Board](src/components/AthleteBoard.tsx), [crowd](src/components/WeekendCrowd.tsx) |
| F08 | Social invitations | Invite an athlete to coffee or arrange a pre-run meeting with Priya. A coffee invitation and café RSVP are separate. | Simulated replies. One tester can play both sides. | [Profiles](src/components/RunnerProfile.tsx), [meetup](src/screens/Runners.tsx) |
| F09 | Relationship memory | See Amara from Copenhagen, revisit shared events and find opportunities to reconnect through chat. | Partial. Copenhagen is seeded. Marking London attendance associates named participants locally. Shared attendance cannot establish friendship or consent. | [Connections](src/data/connections.ts), [People](src/screens/People.tsx) |
| F10 | After the event | Choose Keep in touch, ask Priya about Berlin and download a personalized weekend bib. | Partial. Attendance is simulated, connection choices are one-sided and Berlin is a prompt. | [People](src/screens/People.tsx), [bib](src/components/WeekendKit.tsx) |
| F11 | Logistics | Check the meeting point, hotel walk, illustrative bib-pickup travel time and day-before reminder with the host. | Simulated map, times and demo clock. No navigation service or push delivery. | [Meeting point](src/components/MeetingPoint.tsx), [Weekend](src/screens/RaceHome.tsx) |
| F12 | Multi-sport support | Plan separate London Marathon and HYROX London weekends with different dates, commitments, activity types and rosters. | Implemented for two seeded weekends. No live multi-city marketplace. | [Fixtures](src/data/seed.json), [rosters](src/data/runners.ts) |

### Technical baseline and evidence limits

At the recorded revision, 37 automated tests passed across six suites covering matching, planning, seed consistency, athlete rosters, shared history and RSVPs. Run `npm test` for current results, `npm run build` for a production build and `npm run demo` for the standalone HTML demo at `dist/Kudos-demo.html`. The demo file is generated locally. See the [run guide](README.md).

The app stores state in this browser under `kudos:v1`. Chat is scoped to the selected race. New chat clears its conversation while preserving saved plans and crew. A full demo reset clears local demo state. Use a fresh browser profile for each participant. Never count scripted actions, automated tests or seeded relationships as pilot evidence.

## 2. Key use cases illustrating the proposed edge

### U01 — Coordinate a whole weekend (F01–F05, T02–T03)

Sofia is traveling alone, staying in Marylebone and racing Sunday. Open the Sofia and Priya demo and choose **Ask Kudos → Plan my weekend**. Alternatively, type “I’m arriving Thursday evening, staying in Marylebone and racing Sunday. I’d love to meet people without tiring myself out.”

| Suggested slot | Plan | Reason to consider it |
|---|---|---|
| Friday 07:30 | Regent’s Park shakeout | 3 km, no-drop, about 10 minutes from the hotel, before bib pickup |
| Saturday 18:00 | Pasta dinner | A social activity before race day, £18 in the fixture |
| Sunday 15:30 | Coffee | After the expected 15:00 finish, with Amara on the roster |

The proposed edge is combining athletic preparation, logistics and opportunities to meet people in one decision. Test whether it reduces planning effort.

### U02 — Replan around a change (F04, F06, T04–T05)

Before approving U01, type “Actually, I’ll finish closer to 4:30 and Saturday I’d rather stay in.”

- Friday stays. Saturday pasta drops out. Sunday coffee conflicts with the revised 16:30 finish.
- Monday 10:00 recovery is full. “Yes please” selects the waitlist in the draft. It does not reserve a spot.
- Open Review plan and close it. Check that Weekend and the saved finish time have not changed. Reopen and approve to save the selected actions.
- Repeat after confirming coffee first. The existing RSVP should be flagged and remain until the athlete explicitly cancels it.

The proposed edge is explaining dependencies and preserving control when plans change. This is the strongest agent demonstration.

### U03 — Meet before arriving (F07–F08, T06–T09)

Open Priya on Weekend, inspect her easy pace and shared plans, save the Friday shakeout, then ask to meet five minutes early at Hanover Gate. Switch to the simulated Priya role to accept. Use the demo clock for the reminder and attendance sequence. Test whether a specific meeting arrangement makes arriving alone easier. One person playing both roles cannot validate mutual interest.

### U04 — Reconnect across cities (F09–F10, T10–T11)

Start with “Anyone I know from Copenhagen?” Open Amara’s profile, see the shared September 2026 shakeout and inspect London coffee. Try a separate coffee invitation. After attending the London shakeout, choose Keep in touch and explore the Berlin suggestion with Priya. The proposed edge is continuity across trips. A Berlin click measures interest only. A second verified meeting is stronger evidence.

### U05 — Meet across sports (F07, F12, T12)

Use London locals and HYROX filters to find James, a local HYROX athlete. Explore coffee and recovery with visiting runners. In a separate HYROX London session, choose Shoreditch, review Friday’s primer and opt into Sunday recovery’s waitlist. Check whether visiting athletes and local participants see independent value in meeting across sports.

## 3. Example scenarios for usability sessions

Use these as task intentions. Let participants choose their own words and paths. The expected behavior is a test oracle, not a guarantee that every phrasing currently works.

| ID | Persona and example | Expected behavior or gap to observe |
|---|---|---|
| S01 | First-time solo runner — “I don’t know anyone. Find something small.” | Surface smaller groups and show solo attendees. Ask what feels comfortable if needed. |
| S02 | Performance-focused runner — “Find an easy shakeout before bib pickup.” | Match distance, pace, location and timing. Exclude incompatible effort. |
| S03 | Introverted traveler — “I’d prefer quiet company.” | Prefer smaller groups. Check whether capacity actually predicts the social atmosphere. |
| S04 | Late arrival — “I arrive Friday evening.” | Exclude earlier activities. Check that the athlete understands the assumed arrival window. |
| S05 | Budget-conscious student — “Free events only.” | Exclude paid options, including paid waitlists. |
| S06 | Returning athlete — “Anyone I know from Copenhagen?” | Surface Amara and explain the shared event. Never invent a connection. |
| S07 | Delayed finisher — “I’m finishing later than expected.” | Ask for the new time, then explain conflicts. Automatic clarification is a gap. Test again with 16:30. |
| S08 | HYROX competitor — “Find a warm-up near Shoreditch.” | Find a suitable primer around wave time. Distinguish it from running. |
| S09 | Social traveler — “I want to meet someone for coffee.” | Show the meetup and relevant people. Separate an invitation from an RSVP. |
| S10 | Recovering athlete — “What can I do Monday?” | In the marathon demo show recovery availability and clearly identify waitlist-only status. |

## 4. Proposed roadmap

Priority describes learning order. A proposed feature has no assumed delivery date. Start V01 with the current prototype. Use findings to decide which gaps justify engineering.

### P0 — Essential learning and real-pilot readiness

| ID | Missing or incomplete capability | Proposed action and acceptance evidence | Tests |
|---|---|---|---|
| P0-01 | Conversational clarification | Ask for missing times, ambiguous preferences or unsupported requests. Preserve the last valid draft until clarified. | T02, T04 |
| P0-02 | Visible constraints | Show editable chips for area, pace, group size, budget and unavailable days. Removing one updates the draft without resetting the others. | T03–T05 |
| P0-03 | Independent identities | Use two devices and separate identities. Only the recipient can accept or decline an invitation. | T07, T10 |
| P0-04 | Shared availability | Maintain a host-confirmed capacity list. Test two requests for the last seat, cancellation and waitlist movement. Never issue two confirmations for one spot. | T05, T08 |
| P0-05 | Attendance | Reconcile attendance with a named host or check-in list. Distinguish no-shows, cancellations and waitlist-only entries. | T08, T10 |
| P0-06 | Private feedback | Ask whether they attended, felt welcome, matched the expected intensity and would meet again. Allow skipping. | T03, T09 |
| P0-07 | Second plan | Let an athlete choose a person and a specific follow-up activity. Record invitation, independent reply and attendance separately. | T10–T11 |
| P0-08 | Analytics | Record session source, requests, no matches, declines, draft revisions, approvals, attendance and repeat meetings with deduplication. Separate demo and pilot data. | T01–T12 |
| P0-09 | Consent and safety | Add visibility choices, mutual connection consent, blocking, reporting and a named response contact. Verify that blocked users cannot initiate contact. | T06–T10 |

**First three builds** — Combine P0-01 and P0-02 for clarification and editable preferences. Next, test independent coordination with P0-03 and P0-04. Then close the attendance, feedback and second-plan loop with P0-05 through P0-07. Include measurement and privacy safeguards throughout. Manual coordination can support a small pilot before building integrations.

### P1 — Differentiation and retention

| ID | Proposed capability | Example or decision signal |
|---|---|---|
| P1-01 | Cross-race history | Select Berlin while retaining London history and reconfirming current preferences. |
| P1-02 | Proactive suggestions | Offer a relevant reunion with people who have opted into discovery. |
| P1-03 | Flexible conversation | Support unscripted multi-part requests identified during V01 and V02. |
| P1-04 | Shared itinerary | Let two athletes find mutually available times and approve separately. |
| P1-05 | Local recommendations | Collect community tips for cafés, running routes and recovery spots. |
| P1-06 | Live routes | Replace illustrative walking and transit estimates with verified directions. |
| P1-07 | Race passport | Collect past weekends, bibs and consented shared memories. |
| P1-08 | Notifications | Deliver opted-in reminders, invitation responses and schedule changes. |
| P1-09 | Event quality | Verify hosts and collect pace accuracy, beginner friendliness and welcome ratings. |

### P2 — Commercialization and scale

Deferred until there is evidence of athlete demand and reliable operations.

| ID | Proposed capability | What to establish first |
|---|---|---|
| P2-01 | Host dashboard and self-service events | Keep the dashboard closed in the current demo. Observe manual host workflows first. |
| P2-02 | Payments and booking commissions | Validate paid demand, cancellations, refunds and host economics. |
| P2-03 | Premium subscriptions | Identify what repeat athletes would pay for. |
| P2-04 | Brand sponsorships | Establish audience fit and voluntary participation. |
| P2-05 | Organizer partnerships | Measure qualified signups from organizer distribution. |
| P2-06 | Multi-city inventory | Verify repeatable supply and accurate listings in one city first. |
| P2-07 | Sponsor reporting | Agree on permitted, measurable attendance and redemption outcomes. |

## 5. Proposed product validation tests

**All targets below are initial decision criteria. No results are assumed.** For small samples report raw counts, denominators, missing responses and uncertainty. A missed target should prompt investigation. A small pilot cannot establish market-wide demand.

| ID | Hypothesis | Procedure | Proposed success signal |
|---|---|---|---|
| T01 | Planning creates meaningful friction | Before showing Kudos, ask how participants organized their last race trip. Record issues raised without prompting. | At least 7 of 10 independently describe a relevant problem. |
| T02 | Ask Kudos saves time | Compare equivalent tasks using usual tools, Explore and chat. Score feasibility against the same constraints. | At least 30% lower median time versus usual tools without worse plan quality. Report the separate comparison with Explore. |
| T03 | Recommendations are relevant | Ask which activities participants would actually choose and why. | At least 8 of 10 identify one genuinely desirable activity. |
| T04 | Replanning supports trust | Introduce a later finish or unavailable day. Ask participants to explain the revised schedule and conflicts. | At least 9 of 10 identify the changes and conflicts correctly. |
| T05 | Permissions are understood | Ask what is suggested, booked or waitlisted before review, after closing review and after approval. | 10 of 10 distinguish states. Any unintended booking is a critical issue. |
| T06 | Social context reduces anxiety | Compare equivalent event pages with and without attendee information. Counterbalance order and use the same willingness scale. | Higher willingness to attend alone with social context. Record privacy objections. |
| T07 | Athletes initiate connections | Offer a real optional introduction before an event. Count unique athletes offered one. | At least 30% voluntarily initiate or accept. Report initiation and acceptance separately. |
| T08 | Reservations lead to attendance | Compare host check-ins with confirmed reservations at event start. | At least 70% of confirmed reservations result in verified attendance. |
| T09 | Solo attendees feel welcome | Ask privately after attendance using a five-point scale. Report response rate. | At least 80% of respondents rate comfort 4 or 5. |
| T10 | An introduction leads to a second plan | Offer an optional activity with someone met at the first event. Verify both parties independently agreed. | At least 25% of first-event attendees agree to a second shared plan. Track completed meetings separately under M11. |
| T11 | Relationship memory changes choices | Compare relevant reunion suggestions with otherwise similar generic suggestions among eligible returning athletes. | Higher selection rate for reconnection. Track actual follow-through and unwanted exposure. |
| T12 | Demand extends to HYROX | Repeat core tasks and interviews with HYROX athletes. Analyze separately from marathon users. | Evidence of independent demand and a documented list of sport-specific requirements. No numerical threshold set yet. |

## 6. Experiment sequence

### V01 — Usability and desirability, ready now

Recruit 10–15 people across solo marathon travelers, HYROX competitors, experienced race travelers and first-time international racers. Ask about the last trip before showing the app. Avoid telling participants which feature to use.

| Task | Observe |
|---|---|
| Organize a weekend around an upcoming race. | Do they find Ask Kudos without help? |
| Find someone to train with. | Which profile details or controls create trust? |
| Change availability after making a draft. | Can they revise it and explain what changed? |
| Find a person from a previous race. | Do they understand the memory and want to reconnect? |
| Save an activity. | Do they understand what they committed to? |

Record completion, elapsed time, help needed, confusion, spontaneous reactions and unrecognized requests. Label simulated outcomes. Use T01–T06 to prioritize fixes.

### V02 — Incremental value of the agent

Compare A, participants’ usual tools, B, Explore with manual filters, and C, Ask Kudos. Use comparable inventory, task difficulty and time limits. Randomize groups or rotate task order with equivalent scenarios to reduce learning effects. Define a feasible plan before testing. It must fit the stated time, arrival, budget, location and exertion constraints. A waitlist cannot fulfill a required confirmed slot.

Measure planning time, unresolved conflicts, suitable activities found, confidence and willingness to reuse. Record incomplete tasks separately. Compare C with B to isolate chat’s contribution and C with A to estimate practical value. Use T02–T05.

### V03 — Real community pilot

Start with one city, one race weekend, 20–30 visiting athletes and 2–3 hosts. Offer a shakeout or warm-up, social dinner and post-race coffee. Use a host-maintained capacity list, named point of contact and independently accepted introductions. Obtain consent, minimize shared data and provide a way to opt out or report concerns. Collect host-verified check-ins and private feedback. Use T07–T10.

### V04 — Retention follow-up

Follow consenting participants for 30 days, then again when planning their next race. Record whether they kept in touch, organized a second activity, invited a friend, returned to plan another race or reconnected in a different city. Distinguish independent arrangements, product-mediated arrangements and verified attendance. Use T10–T12 and M11–M12. Report participants whose follow-up window is incomplete separately.

## 7. Measurement dictionary

**North Star M11** — Percentage of first-time attendees who complete a second activity within 30 days with someone they first met through Kudos. This measures a repeat relationship. A saved event, a sent invitation and a mutual agreement are earlier signals.

| ID | Stage | Proposed definition |
|---|---|---|
| M01 | Acquisition | Unique race-weekend guide signups by partner and race. Divide by unique guide visitors when available. |
| M02 | Activation | Onboarded athletes who finish a first feasible personalized plan divided by onboarded athletes. |
| M03 | Agent use | Onboarded athletes submitting at least one chat request divided by onboarded athletes. |
| M04 | Agent quality | First drafts approved without correction divided by first drafts shown. Also report no-match sessions, decline reasons and successful revisions. |
| M05 | Booking | Onboarded athletes with at least one confirmed RSVP divided by onboarded athletes. Report waitlists separately. |
| M06 | Attendance | Host-verified check-ins against confirmed reservations divided by confirmed reservations at start. Unit is a reservation. |
| M07 | Introductions | Independently accepted introductions divided by valid invitations delivered. Track unique participants separately for T07. |
| M08 | Welcome | Solo attendees rating comfort 4 or 5 divided by solo attendees answering the question. Report nonresponse. |
| M09 | Relationships | Pairs independently choosing Keep in touch divided by eligible pairs offered that choice. Count each pair once. |
| M10 | Repeat intent | First-event attendees with a mutually agreed second plan divided by first-event attendees. |
| M11 | Repeat activity | Unique first-time attendees with a verified second activity with a new Kudos acquaintance within 30 days divided by all first-time attendees whose 30-day window has elapsed. Count each athlete once. Report missing follow-up. |
| M12 | Cross-race retention | Eligible athletes who return for a different race weekend divided by eligible athletes in the follow-up cohort. Report return visits and confirmed RSVPs separately. |

For M11, establish that the pair first met through Kudos with independent confirmation. Record distinct event IDs, dates and attendance for both people. Exclude fictional records, prior acquaintances and duplicate check-ins. Preserve the distinction between unknown outcomes and known nonattendance.

### Evidence record template

Copy one record per study or test. Use pseudonymous IDs and aggregate counts. Keep raw personal data and identifiable transcripts outside this repository.

```yaml
study_id: null
test_ids: []
metric_ids: []
date: null
prototype_revision: null
sport: null
cohort: null
evidence_type: null # moderated_usability, comparison, live_pilot, follow_up
sample_size: null
numerator: null
denominator: null
missing_or_incomplete: null
observed_result: null
limitations: []
decision: null # continue, revise, stop, insufficient_evidence
next_action: null
```

## 8. Presentation narrative

| Moment | Capability | Intended feeling |
|---|---|---|
| Before I arrive | Ask Kudos plans around my race. | “I feel prepared.” |
| When I arrive | A specific person can meet me before the group starts. | “I don’t have to show up alone.” |
| When plans change | Kudos revises the draft and explains the trade-offs. | “Someone has thought this through.” |
| When I race again | A shared event makes a familiar face visible. | “I already know someone here.” |

The demo can show the full story. The validation program must establish whether athletes choose it, attend and meet again.
