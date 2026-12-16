import { describe, expect, it } from 'vitest';
import { check, match } from '../agent/match';
import { eventsForRace, seed } from '../data';
import { activeRace, initialState, reserve, withdraw } from './store';

for (const race of seed.races) {
  describe(race.name, () => {
    const events = eventsForRace(race.id);
    const coffee = events.find(e => e.format === 'meetup')!;
    const recovery = events.find(e => e.format === 'recovery')!;
    const workout = events.find(e => ['shakeout', 'warm-up'].includes(e.format))!;
    const state = { ...initialState(), raceId: race.id };
    const now = { day: workout.day, time: '06:00' };

    it('blocks social plans during the race, allows an exact finish boundary and keeps overrides local', () => {
      const during = activeRace({ ...state, raceTimes: { [race.id]: { start: '09:00', end: '16:00' } } });
      expect(check(state.profile, coffee, during).ok).toBe(false);
      expect(check(state.profile, { ...coffee, start: '16:00' }, during).ok).toBe(true);
      expect(check(state.profile, coffee, race).ok).toBe(true);
      expect(reserve({ ...state, raceTimes: { [race.id]: { start: '09:00', end: '16:00' } } }, coffee).saved).toEqual({});
    });

    it('rejects started, attended and full closed events even for direct RSVPs', () => {
      expect(reserve({ ...state, now: { day: coffee.day, time: coffee.start } }, coffee).saved).toEqual({});
      expect(reserve({ ...state, attended: [coffee.id] }, coffee).saved).toEqual({});
      expect(reserve(state, { ...recovery, waitlist: false }).saved).toEqual({});
    });

    it('keeps waitlists independent and allows an explicit rebooking after withdrawal', () => {
      const saved = reserve(reserve(state, workout), recovery);
      expect(saved.saved).toEqual({ [workout.id]: 'confirmed', [recovery.id]: 'waitlist' });
      const left = withdraw(saved, recovery);
      expect(left.saved).toEqual({ [workout.id]: 'confirmed' });
      expect(left.declined).toContain(recovery.id);
      expect(reserve(left, recovery).saved[recovery.id]).toBe('waitlist');
      const cancelled = withdraw({ ...left, meetup: 'accepted' }, workout);
      expect(cancelled.saved).toEqual({});
      if (race.type === 'marathon') expect(cancelled.meetup).toBe('none');
    });

    it('fills freed slots before ranking, respecting the clock and waitlist status', () => {
      const profile = { ...state.profile, areaId: race.type === 'marathon' ? 'marylebone' : 'shoreditch' };
      const options = race.type === 'marathon' ? events : [...events, { ...coffee, id: 'nearby', walkMinutes: { [profile.areaId]: 5 } }];
      const picks = match(profile, options, race, [], { ...state, now });
      expect(picks).toHaveLength(2);
      const saved = Object.fromEntries(picks.map(p => [p.event.id, 'confirmed' as const]));
      const remaining = match(profile, options, race, [], { ...state, saved, now });
      expect(remaining.map(p => p.event.id)).toContain(recovery.id);
      const later = { day: workout.day, time: workout.start };
      expect(match(profile, events, race, [], { ...state, now: later }).map(p => p.event.id)).not.toContain(workout.id);
      expect(match(profile, events, race, [], { ...state, now: later, saved: { [recovery.id]: 'waitlist' } })
        .map(p => p.event.id)).not.toContain(recovery.id);
    });
  });
}

it('leaves flexible pickup movable without lowering a plan’s score', () => {
  const race = seed.races[0];
  const run = { ...seed.events[0], start: '11:00', end: '11:45' };
  const profile = initialState().profile;
  expect(check(profile, run, race)).toEqual(check(profile, run, { ...race, commitments: [] }));
});
