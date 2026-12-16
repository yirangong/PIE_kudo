import { expect, it } from 'vitest';
import { seed } from './index';
import { runners, weekendAthletes } from './runners';

it('seeds 240 distinct weekend runners and reconciles each London RSVP list', () => {
  expect(new Set(runners.map(r => r.id)).size).toBe(240);
  for (const event of seed.events) {
    const going = runners.filter(r => r.events.includes(event.id));
    expect(going.length).toBe(event.going);
    expect(going.filter(r => r.solo).length).toBe(event.goingSolo);
  }
});


it('keeps locals visible across weekends and visitors with their race', () => {
  const [marathon, hyrox] = seed.races.map(race => weekendAthletes(race).map(r => r.id));
  expect(marathon).toEqual(expect.arrayContaining(['priya', 'amara', 'james', 'ade']));
  expect(hyrox).toEqual(expect.arrayContaining(['mia', 'amara', 'james', 'ade']));
  expect(marathon).not.toContain('mia');
  expect(hyrox).not.toContain('priya');
  expect(runners.find(r => r.id === 'james')!.upcomingRaces).not.toContain(seed.user.raceId);
});

it('offers mixed coffee and recovery groups on each weekend without crossing dates', () => {
  for (const race of seed.races) {
    const weekend = weekendAthletes(race);
    for (const format of ['meetup', 'recovery']) {
      const event = seed.events.find(e => e.raceId === race.id && e.format === format)!;
      const group = weekend.filter(r => r.events.includes(event.id));
      expect(group).toHaveLength(event.going);
      expect(group.some(r => r.homeCity === race.city && !r.upcomingRaces.includes(race.id))).toBe(true);
      expect(group.some(r => r.upcomingRaces.includes(race.id))).toBe(true);
      expect(new Set(group.flatMap(r => r.sports))).toEqual(new Set(['Running', 'HYROX']));
    }
  }
});
