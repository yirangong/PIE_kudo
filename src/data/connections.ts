import { seed } from './index';
import { shortDate } from '../agent/time';

// A shared weekend before the London demo. This doesn't count as a London RSVP.
const pastWeekends = [
  { city: 'Copenhagen', date: 'Sep 2026', event: 'Half marathon shakeout', athletes: ['amara'] },
];

export function sharedWeekends(attended: string[], runnerId: string) {
  const recent = seed.events
    .filter(e => attended.includes(e.id) && seed.people.some(p => p.id === runnerId && p.eventIds.includes(e.id)))
    .sort((a, b) => (b.day + b.start).localeCompare(a.day + a.start))
    .map(e => ({
      city: seed.races.find(r => r.id === e.raceId)!.city,
      date: shortDate(e.day) + ' ' + e.day.slice(0, 4),
      event: [e.title, e.titleItalic].filter(Boolean).join(' '),
    }));
  return [...recent, ...pastWeekends.filter(w => w.athletes.includes(runnerId))];
}
