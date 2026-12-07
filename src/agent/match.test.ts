import { describe, expect, it } from 'vitest';
import { seed, raceById } from '../data';
import type { EventItem } from '../data/types';
import { check, classify, match, whyItFits, type Profile } from './match';

const london = raceById('london-marathon-2027');
const events = seed.events;
const sofia: Profile = {
  areaId: seed.user.areaId,
  easyPace: seed.user.easyPace,
  tags: seed.user.tags,
  social: 'small-group',
};
const ev = (id: string) => events.find((e) => e.id === id)!;
const ids = (p: { event: EventItem }[]) => p.map((x) => x.event.id);

describe('match', () => {
  it("proposes Sofia's shakeout first, then coffee after the finish", () => {
    expect(ids(match(sofia, events, london))).toEqual(['ev-shakeout-regents', 'ev-coffee-after']);
  });

  it('returns at most two proposals', () => {
    const loose: Profile = { ...sofia, tags: ['shakeout', 'coffee-after', 'carb-load-dinner', 'recovery'] };
    expect(match(loose, events, london).length).toBe(2);
  });

  it('writes the why-it-fits sentence in the brand voice', () => {
    const [first] = match(sofia, events, london);
    expect(first.why).toBe('Fits before bib pickup, at your easy pace, 10 minutes from your hotel.');
  });

  it('never proposes ev-tempo-hard', () => {
    const everyone: Profile = { ...sofia, tags: ['workout', 'shakeout'] };
    expect(ids(match(everyone, events, london))).not.toContain('ev-tempo-hard');
    const v = check(sofia, ev('ev-tempo-hard'), london);
    expect(v.ok).toBe(false);
  });

  it('rejects anything harder than an easy 5 km in the 2 days before', () => {
    const hard: EventItem = { ...ev('ev-shakeout-regents'), id: 'x', distanceKm: 8 };
    expect(check(sofia, hard, london)).toEqual({ ok: false, reason: 'Too hard this close to the race.' });
  });

  it('rejects any workout on race morning', () => {
    const morning: EventItem = { ...ev('ev-shakeout-regents'), id: 'y', day: '2027-04-25', start: '07:00', end: '07:30' };
    expect(classify(morning, london)).toBe('race-day');
    expect(check(sofia, morning, london).ok).toBe(false);
  });

  it('classifies race-day events after the finish as post', () => {
    expect(classify(ev('ev-coffee-after'), london)).toBe('post');
    expect(classify(ev('ev-recovery'), london)).toBe('post');
    expect(classify(ev('ev-shakeout-regents'), london)).toBe('pre');
  });

  it('rejects meeting points more than 20 minutes away', () => {
    const v = check(sofia, ev('ev-canal-easy'), london);
    expect(v.ok).toBe(false);
    expect(check({ ...sofia, areaId: 'kings-cross' }, ev('ev-canal-easy'), london).ok).toBe(true);
  });

  it('rejects full events unless they have a waitlist', () => {
    expect(check(sofia, ev('ev-recovery'), london).ok).toBe(true);
    const full: EventItem = { ...ev('ev-recovery'), waitlist: false };
    expect(check(sofia, full, london)).toEqual({ ok: false, reason: 'Full, with no waitlist.' });
  });

  it('skips declined events', () => {
    expect(ids(match(sofia, events, london, ['ev-shakeout-regents']))).not.toContain('ev-shakeout-regents');
  });

  it('a "Time" answer brings in something later in the day', () => {
    const after = match({ ...sofia, boosts: ['later'] }, events, london, ['ev-shakeout-regents']);
    expect(ids(after)).toEqual(['ev-coffee-after', 'ev-pasta']);
  });

  it('a "Distance" answer tightens the walk to 15 minutes', () => {
    const far: EventItem = { ...ev('ev-pasta'), id: 'z', walkMinutes: { marylebone: 18 } };
    expect(check(sofia, far, london).ok).toBe(true);
    expect(check({ ...sofia, boosts: ['closer'] }, far, london).ok).toBe(false);
  });

  it('only uses the first three reasons in the sentence', () => {
    expect(whyItFits(['a', 'b', 'c', 'd'])).toBe('Fits a, b, c.');
  });
});
