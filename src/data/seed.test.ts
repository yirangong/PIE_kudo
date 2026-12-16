import { expect, it } from 'vitest';
import canonical from '../../docs/product/seed-data.json';
import { seed } from './index';

it('ships the documented demo fixtures', () => {
  expect(seed).toEqual(canonical);
});

it('resolves each event, race, host and sponsor used by the demo', () => {
  for (const group of [seed.races, seed.events, seed.hosts, seed.people, seed.sponsors]) {
    expect(new Set(group.map(item => item.id)).size).toBe(group.length);
  }
  for (const event of seed.events) {
    expect(seed.races.some(race => race.id === event.raceId)).toBe(true);
    expect(seed.hosts.some(host => host.id === event.hostId)).toBe(true);
    if (event.sponsorId) expect(seed.sponsors.some(s => s.id === event.sponsorId)).toBe(true);
    expect(event.goingSolo).toBeLessThanOrEqual(event.going);
    expect(event.going).toBeLessThanOrEqual(event.capacity);
  }
  for (const person of seed.people) {
    for (const id of person.eventIds) expect(seed.events.some(event => event.id === id)).toBe(true);
  }
});
