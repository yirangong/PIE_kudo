import { expect, it } from 'vitest';
import { sharedWeekends } from './connections';

it('keeps the Copenhagen connection separate from London attendance', () => {
  expect(sharedWeekends([], 'amara').map(w => w.city)).toEqual(['Copenhagen']);
  expect(sharedWeekends([], 'priya')).toEqual([]);
  expect(sharedWeekends(['ev-shakeout-regents'], 'amara')).toHaveLength(1);
});

it('shows shared events in reverse order and only for attendees', () => {
  const attended = ['ev-shakeout-regents', 'ev-coffee-after'];
  expect(sharedWeekends(attended, 'amara').map(w => w.city)).toEqual(['London', 'Copenhagen']);
  expect(sharedWeekends(attended, 'priya').map(w => w.event)).toEqual(['A shakeout before bib pickup']);
  expect(sharedWeekends(attended, 'ade')).toHaveLength(2);
  expect(sharedWeekends(attended, 'james')).toEqual([]);
});
