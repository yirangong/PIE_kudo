import athleteNames from './athlete-names.json';
import { seed } from './index';
import type { Person, Race } from './types';

export const shakeout = 'ev-shakeout-regents';
export type Runner = Omit<Person, 'eventIds'> & { events: string[]; pace: string };

const [marathon, hyrox] = seed.races;
const visitors = ['Leeds', 'Dublin', 'Paris', 'Bristol'];
function makeAthlete(name: string, i: number): Person {
  const race = i % 4 < 2 ? marathon : hyrox;
  const local = i % 5 === 0;
  const sports = i % 3 === 0 ? ['Running', 'HYROX'] : [race === marathon ? 'Running' : 'HYROX'];
  return {
    id: 'runner-' + i, name, sports, solo: i % 2 === 0,
    homeCity: local ? 'London' : visitors[Math.floor(i / 4) % visitors.length],
    upcomingRaces: local ? [] : [race.id], eventIds: [],
    history: race === marathon ? '2 half marathons' : '1 HYROX finish',
    openTo: local ? 'Coffee and local routes' : 'Coffee and recovery',
    bio: '',
  };
}

export const runners: Runner[] = [...seed.people, ...athleteNames.map(makeAthlete)]
  .map(({ eventIds, ...person }, i) => ({
    ...person, events: [...eventIds], pace: ['6:15', '6:30', '6:00', '5:45', '6:45'][i % 5],
  }));

export function weekendAthletes(race: Race) {
  return runners.filter(r => r.homeCity === race.city || r.upcomingRaces.includes(race.id));
}

// Preserve named guests, then fill each host's roster and solo count from this weekend.
for (const race of seed.races) {
  const athletes = weekendAthletes(race);
  for (const event of seed.events.filter(e => e.raceId === race.id)) {
    const sport = event.distanceKm ? 'Running' : event.format === 'warm-up' ? 'HYROX' : null;
    for (const solo of [true, false]) {
      const target = solo ? event.goingSolo : event.going - event.goingSolo;
      const group = athletes.filter(r => r.solo === solo);
      const named = group.filter(r => r.events.includes(event.id)).length;
      group.filter(r => r.id.startsWith('runner-') && (!sport || r.sports.includes(sport)))
        .sort((a, b) => a.events.length - b.events.length)
        .slice(0, target - named).forEach(r => r.events.push(event.id));
    }
  }
}

export function coffeeInviteKey(eventId: string | undefined, athleteId: string) {
  return eventId + '/' + athleteId;
}

export function contextFor(r: Runner, race: Race) {
  const local = r.homeCity === race.city;
  if (r.upcomingRaces.includes(race.id)) return local ? 'London local · Racing with you' : 'Racing with you';
  return 'London local · Open to coffee';
}
