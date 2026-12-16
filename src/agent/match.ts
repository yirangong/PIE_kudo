// The simulated agent. Pure functions only: no React, no storage, no clock.
// Spec: docs/product/prototype-spec.md, "Matching".

import type { EventItem, Race } from '../data/types';
import { dayNum, mins, paceSec } from './time';

export type Social = 'small-group' | 'happy-to-chat' | 'quiet';
/** What a "Not this one" answer teaches Kudos. */
export type Boost = 'later' | 'no-pace' | 'closer' | 'smaller';
export type Timing = 'pre' | 'race-day' | 'post';

export interface Profile {
  areaId: string;
  easyPace: string;
  tags: string[];
  social: Social;
  boosts?: Boost[];
}

export interface Proposal {
  event: EventItem;
  timing: Timing;
  score: number;
  reasons: string[];
  why: string;
}

export type Verdict =
  | { ok: true; timing: Timing; score: number; reasons: string[] }
  | { ok: false; reason: string };

export const MAX_PROPOSALS = 2;
const MAX_WALK = 20;
const CLOSER_WALK = 15;
const PACE_TOLERANCE_SEC = 30;
const EASY_RUN_MAX_KM = 5;
const LATER_FROM = '09:00';

const TAG_PHRASES: Record<string, string> = {
  shakeout: 'the shakeout you asked for',
  'warm-up': 'the warm-up you asked for',
  'carb-load-dinner': 'the carb-load dinner you asked for',
  'coffee-after': 'the coffee you asked for',
  recovery: 'the recovery you asked for',
};

/** End of the race (the fixed race-start commitment), in minutes. */
function raceFinish(race: Race): number {
  const c = race.commitments.find((x) => x.day === race.raceDay && !x.flexible);
  return c ? mins(c.end) : mins(race.startTime) + 300;
}

/**
 * pre: 1–3 days before. race-day: race day, before the finish.
 * post: race day after the finish, or the day after. null: outside the weekend.
 */
export function classify(event: EventItem, race: Race): Timing | null {
  const daysBefore = dayNum(race.raceDay) - dayNum(event.day);
  if (daysBefore >= 1 && daysBefore <= 3) return 'pre';
  if (daysBefore === 0) return mins(event.start) >= raceFinish(race) ? 'post' : 'race-day';
  if (daysBefore === -1) return 'post';
  return null;
}

const isRun = (e: EventItem) => e.distanceKm > 0;
const isWorkout = (e: EventItem) =>
  isRun(e) || ['workout', 'warm-up', 'shakeout'].includes(e.format);

/** Does any pace within easy ±0:30 fall inside the event's range? */
function paceOverlaps(e: EventItem, easyPace: string): boolean {
  if (!e.paceMin || !e.paceMax) return false;
  const easy = paceSec(easyPace);
  return (
    paceSec(e.paceMin) <= easy + PACE_TOLERANCE_SEC &&
    paceSec(e.paceMax) >= easy - PACE_TOLERANCE_SEC
  );
}

function socialFits(e: EventItem, social: Social): boolean {
  if (social === 'quiet') return e.capacity <= 12;
  if (social === 'small-group') return e.capacity <= 16;
  return e.capacity > 16;
}

export interface Availability {
  now: { day: string; time: string };
  saved: Record<string, 'confirmed' | 'waitlist'>;
  attended: string[];
}

export function bookingBlock(e: EventItem, race: Race, availability: Availability): string | null {
  const { now, attended } = availability;
  if (e.raceId !== race.id) return 'This plan belongs to another weekend.';
  if (attended.includes(e.id)) return 'Attended';
  if (e.day + e.start <= now.day + now.time) return 'This plan has already started.';
  if (clashes(e, race)) return 'This overlaps your race or wave.';
  if (e.going >= e.capacity && !e.waitlist) return 'Full, with no waitlist.';
  return null;
}

function clashes(e: EventItem, race: Race): boolean {
  return race.commitments.some(
    (c) => !c.flexible && c.day === e.day && mins(e.start) < mins(c.end) && mins(c.start) < mins(e.end),
  );
}

function timingPhrase(e: EventItem, timing: Timing, race: Race): string {
  if (timing === 'pre') {
    const flexible = race.commitments.find(
      (c) => c.flexible && c.day === e.day && mins(e.end) <= mins(c.start),
    );
    if (flexible) return `before ${flexible.label.replace(/\s*\(.*\)$/, '').toLowerCase()}`;
    const d = dayNum(race.raceDay) - dayNum(e.day);
    return d === 1 ? 'the day before the race' : `${d} days before the race`;
  }
  if (timing === 'race-day') return 'on race day';
  if (e.day === race.raceDay) return 'after the finish';
  return mins(e.start) < 12 * 60 ? 'the morning after' : 'the day after the race';
}

/** Check one event against the athlete. Rejections say why, in the brand voice. */
export function check(
  profile: Profile,
  event: EventItem,
  race: Race,
  declined: string[] = [],
): Verdict {
  const boosts = profile.boosts ?? [];
  if (event.raceId !== race.id) return { ok: false, reason: 'This one is for another race.' };
  if (declined.includes(event.id)) return { ok: false, reason: 'You passed on this one.' };
  if (event.going >= event.capacity && !event.waitlist)
    return { ok: false, reason: 'Full, with no waitlist.' };

  const timing = classify(event, race);
  if (!timing) return { ok: false, reason: 'Outside your race weekend.' };

  if (clashes(event, race)) return { ok: false, reason: 'This overlaps your race or wave.' };
  const daysBefore = dayNum(race.raceDay) - dayNum(event.day);
  if (timing === 'race-day' && isWorkout(event))
    return { ok: false, reason: 'Kudos never suggests a workout on race morning.' };
  if (
    timing === 'pre' &&
    daysBefore <= 2 &&
    (event.distanceKm > EASY_RUN_MAX_KM || event.format === 'workout')
  )
    return { ok: false, reason: 'Too hard this close to the race.' };

  const paceFits = paceOverlaps(event, profile.easyPace);
  if (isRun(event) && !paceFits && !event.noDrop)
    return { ok: false, reason: 'Faster than your easy pace, and not no-drop.' };

  const maxWalk = boosts.includes('closer') ? CLOSER_WALK : MAX_WALK;
  const walk = event.walkMinutes[profile.areaId];
  if (walk === undefined || walk > maxWalk)
    return {
      ok: false,
      reason: `${walk ?? 'Too many'} minutes from where you're staying. Kudos looks within ${maxWalk} minutes.`,
    };

  let score = 0;
  const reasons: string[] = [timingPhrase(event, timing, race)];

  if (isRun(event)) reasons.push(paceFits ? 'at your easy pace' : 'no-drop, so nobody gets left');
  reasons.push(`${walk} minutes from your hotel`);

  const tagHits = event.tags.filter((t) => profile.tags.includes(t));
  score += 2 * tagHits.length;
  tagHits.forEach((t) => TAG_PHRASES[t] && reasons.push(TAG_PHRASES[t]));

  if (socialFits(event, profile.social)) {
    score += 1;
    reasons.push(profile.social === 'happy-to-chat' ? 'in a bigger, chatty group' : 'in a small group');
  }


  if (boosts.includes('later') && mins(event.start) > mins(LATER_FROM)) score += 2;
  if (boosts.includes('no-pace') && !event.paceMin) score += 2;
  if (boosts.includes('closer') && walk <= 10) score += 1;
  if (boosts.includes('smaller') && event.capacity <= 12) score += 2;

  return { ok: true, timing, score, reasons };
}

/** "Fits before bib pickup, at your easy pace, 10 minutes from your hotel." */
export function whyItFits(reasons: string[]): string {
  return `Fits ${reasons.slice(0, 3).join(', ')}.`;
}

/** Up to two proposals, best first; ties go to whichever happens first. */
export function match(
  profile: Profile,
  events: EventItem[],
  race: Race,
  declined: string[] = [],
  availability?: Availability,
): Proposal[] {
  const out: Proposal[] = [];
  for (const event of events) {
    if (availability && (availability.saved[event.id] || bookingBlock(event, race, availability))) continue;
    const v = check(profile, event, race, declined);
    if (v.ok) out.push({ event, timing: v.timing, score: v.score, reasons: v.reasons, why: whyItFits(v.reasons) });
  }
  return out
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.event.day + a.event.start).localeCompare(b.event.day + b.event.start),
    )
    .slice(0, MAX_PROPOSALS);
}

/** Copy for the proposal that a "Not this one" answer brought in. */
export const BOOST_NOTES: Record<Boost, string> = {
  later: 'Kudos moved this later in the day.',
  'no-pace': 'Kudos found one with no pace to hold.',
  closer: 'Kudos kept this one closer to your hotel.',
  smaller: 'Kudos looked for a smaller table.',
};

/** The four answers to "What was off?" */
export const DECLINE_REASONS: { label: string; boost: Boost }[] = [
  { label: 'Time', boost: 'later' },
  { label: 'Pace', boost: 'no-pace' },
  { label: 'Distance', boost: 'closer' },
  { label: 'Vibe', boost: 'smaller' },
];
