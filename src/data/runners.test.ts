import { expect, it } from 'vitest';
import { seed } from './index';
import { runners } from './runners';

it('seeds 240 distinct weekend runners and reconciles each London RSVP list', () => {
  expect(new Set(runners.map(r => r.id)).size).toBe(240);
  for (const event of seed.events.filter(e => e.raceId === seed.user.raceId)) {
    const going = runners.filter(r => r.events.includes(event.id));
    expect(going.length).toBe(event.going);
    expect(going.filter(r => r.solo).length).toBe(event.goingSolo);
  }
});
