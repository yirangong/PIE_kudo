# Kudos — product brief

Source: Yiran Gong's COMS 4460 (PIE) pitch deck. This brief is what the prototype needs to show; the deck has the full market and business case.

## One line

Kudos helps solo athletes build community through workouts on race weekend.

## The problem

You've booked your race and your hotel. Maybe it's your fifth HYROX or your first marathon. Either way, you land in a city you don't know and scroll group chats looking for someone to train with before the race, or grab coffee with afterward. Racing is hard and meeting new people is scary. Today athletes patch it together from Eventbrite, fitness-app subgroups, local club pages and Facebook groups.

## The product

A fitness social network plus a proactive, permissioned AI agent.

1. **Personalized discovery.** The athlete tells Kudos when they race, their pace, where they're staying and what they're up for. Kudos proposes welcoming local activities that fit their schedule, pace and training needs: a marathon shakeout, a HYROX warm-up at a local gym, or a post-race meetup.
2. **Booking and coordination.** Kudos checks availability, books with the athlete's approval, sends reminders (meeting point, host's name) and tracks group RSVPs.
3. **Staying connected.** Athletes keep in touch with people they met, reconnect in their home city or at the next race, and share local tips and feedback.

## Who it serves

- **Athletes** (free; premium later): traveling solo marathon and HYROX racers.
- **Hosts** (free; premium later): local run clubs, gyms, studios and cafés that list activities, manage capacity and RSVPs, and turn visiting athletes into bookings.
- **Brands** (sponsorship, two tiers): fitness brands that sponsor a local event to put products in athletes' hands, or partner with an elite athlete on race-week content. They get a recap of attendance, samples distributed and tracked code redemptions.

Revenue: commission on paid bookings, premium subscriptions, and brand sponsorship.

## Top use case: Sofia's London shakeout

Sofia is traveling alone to London for the marathon. She wants to meet other runners before race day, but needs an easy run that fits around bib pickup. She tells Kudos her race schedule, where she's staying and her preferred pace.

Kudos proposes a 3 km, no-drop shakeout led by a nearby studio. Sofia approves; the agent confirms her spot and sends a reminder with the meeting point and the host's name. The studio sets the group size and manages RSVPs in Kudos. A hydration brand offers samples after the run and an optional discount code. While the group hangs out, Sofia meets two other solo runners and makes plans for coffee after the finish.

| For | Value |
|---|---|
| Athlete | A confirmed plan that fits her pace and schedule, with less group-chat coordination and less stress |
| Studio | Reaches visiting runners; capacity and attendance in one place |
| Brand | Product in runners' hands, plus a recap with attendance, samples and redemptions |
| Community | A small, welcoming workout as an easy first introduction |

## What brings people back

- Going to another race next time.
- Staying in touch with fellow athletes and reconnecting in their home city.
- Sharing experiences of local events with the community.
- An invitation from a connection: "we should do it again."

## What we'll build (eventually)

- **A race-aware recommendation system** that learns what fits each athlete's schedule, remembers their social preferences and asks for updates, and knows the difference between a pre-race shakeout and a post-race meetup.
- **A permissioned AI agent** that coordinates availability, tracks RSVPs and books through supported systems. Over time, preference history, recurring host partnerships and feedback on pace and how welcome newcomers felt improve the matches.
- **A host space** to manage events (headcount, confirmations, feedback) and an organization profile.

## Pilot plan (from the deck)

Pilot one race weekend: one race organizer and a small group of local hosts, with a race-weekend guide of confirmed listings, personalized recommendations and RSVPs. Start with a signup form, a host-managed RSVP list and reminders, coordinating schedule changes manually. Build the agent next: live availability, approval-based booking, calendar reminders and group coordination. Then test whether these save athletes planning time and help groups follow through.

## Differentiation

- A confirmed plan from an intelligent system: proactively matching athletes to a welcoming small group and a local host who can confirm a spot, planned around the race schedule and social preferences.
- Distribution through the race ecosystem: local gyms and run clubs introduce Kudos before race day.
- A community of traveling athletes that reconnects across races.
- Attendance and feedback improve future plans: which hosts deliver, which times work, and whether solo athletes felt welcome.
