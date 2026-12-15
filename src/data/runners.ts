import athleteNames from './athlete-names.json';
import { seed } from './index';

const weekendNames = [...seed.people.map(person => person.name), ...athleteNames];
export const shakeout = 'ev-shakeout-regents';
export const runners = weekendNames.map((name, i) => {
  const person = seed.people[i];
  return {
    id: person?.id ?? 'runner-' + i,
    name,
    pace: ['6:15','6:30','6:00','5:45','6:45'][i % 5],
    solo: i % 2 === 0,
    events: [...(person?.eventIds ?? [])],
  };
});
// Fill each event to its seeded attendance, preserving the solo split and recurring faces.
for (const event of seed.events.filter(e => e.raceId === seed.user.raceId)) {
  for (const solo of [true, false]) {
    const target = solo ? event.goingSolo : event.going - event.goingSolo;
    const group = runners.filter(r => r.solo === solo);
    const named = group.filter(r => r.events.includes(event.id)).length;
    group.filter(r => r.events.length === 0).slice(0, target - named).forEach(r => r.events.push(event.id));
  }
}

export type Runner = (typeof runners)[number];
