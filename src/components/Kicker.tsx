import type { EventItem, Race } from '../data/types';
import { classify } from '../agent/match';
import { weekday } from '../agent/time';

const WORD = { pre: 'Pre-race', 'race-day': 'Race day', post: 'After the finish' } as const;

/** "Pre-race — Fri 07:30" */
export function kickerFor(e: EventItem, race: Race): string {
  const t = classify(e, race);
  return `${t ? WORD[t] : 'Race weekend'} — ${weekday(e.day)} ${e.start}`;
}
