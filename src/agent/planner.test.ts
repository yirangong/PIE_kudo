import { describe, it, expect } from 'vitest';
import { initialState, reserve, type DemoState } from '../state/store';
import { eventById, seed } from '../data';
import { approve, ask, buildPlan, emptyChat } from './planner';

const london = initialState();
const race = london.raceId;
const askFor = (state: DemoState, text: string): DemoState => ({
  ...state, chats: { ...state.chats, [state.raceId]: ask(state,text) },
});
const draft = (state: DemoState) => buildPlan(state,state.chats[state.raceId].rules);
const ids = (state: DemoState) => draft(state).picks.map(p => p.event.id);
const weekend = askFor(london, 'Plan my weekend');
const friday = 'ev-shakeout-regents';
const coffee = 'ev-coffee-after';
const later = askFor(weekend, 'Actually, I think I’ll finish closer to 4:30. And Saturday I’d rather stay in.');

describe('Ask Kudos', () => {
  it('plans around arrival, race, area and pace without booking', () => {
    const request = askFor(london,'I’m arriving in London on Thursday evening, racing Sunday. I’d love to meet some people but don’t want to tire myself out.');
    expect(ids(request)).toEqual([friday,'ev-pasta',coffee]);
    expect(ids(weekend)).toEqual(ids(request));
    expect(request.saved).toEqual({});
    expect(askFor(request,'Just a few people. I’m staying in Marylebone.').chats[race].rules.small).toBe(true);
    expect(ids(askFor(london,'I arrive Friday evening'))).toEqual(['ev-pasta',coffee,'ev-recovery']);
    expect(ids(askFor(london,"Find a shakeout near King's Cross"))).toEqual(['ev-canal-easy']);
  });
  it('replans the demo line without accidentally tightening the walking limit', () => {
    expect(ids(later)).toEqual([friday,'ev-recovery']);
    expect(draft(later).finish).toBe('16:30');
    expect(later.raceTimes).toEqual({});
    expect(later.chats[race].excluded).toEqual(['ev-recovery']);
    expect(later.chats[race].turns[1].reply).toContain('15:30');
    expect(approve(later,[friday,'ev-recovery'])).toBe(later);
    const result = approve(later,[friday]);
    expect(result.saved).toEqual({[friday]:'confirmed'});
    expect(result.raceTimes[race].end).toBe('16:30');
    expect(approve(result,[friday])).toBe(result);
  });
  it('leaves confirmed plans alone, including time clashes', () => {
    const booked = reserve(london,eventById(coffee)!);
    const replan = askFor(booked, 'Finish at 4:30 pm, keep Saturday free');
    expect(draft(replan).blocked.get(coffee)).toMatch(/overlaps/);
    expect(approve(replan,[friday]).saved[coffee]).toBe('confirmed');
    expect(askFor(booked,'Cancel coffee').saved).toEqual(booked.saved);
  });
  it('uses past connections and actual attendance', () => {
    const friend = askFor(london,'Who do I already know from Copenhagen?');
    expect(ids(friend)).toEqual([coffee]);
    expect(friend.chats[race].turns[0].reply).toContain('Amara');
    const met = askFor({...london, attended:[friday]},'Find plans with Ade');
    expect(ids(met)).toEqual([coffee]);
    expect(ids(askFor(london,'coffee with Amara'))).toEqual([coffee]);
  });
  it('handles filters, negative requests, unsupported text and bad times', () => {
    expect(ids(askFor(weekend,'Free events only'))).toEqual([friday,coffee]);
    expect(ids(askFor(weekend,'No coffee'))).not.toContain(coffee);
    expect(ids(askFor(weekend,'Nothing on Saturday'))).not.toContain('ev-pasta');
    expect(ids(askFor(weekend,'I’ll finish at 28:30'))).toEqual(ids(weekend));
    expect(ids(askFor(weekend,'pizza delivery'))).toEqual(ids(weekend));
    expect(askFor(london,'Hello').chats[race].planned).toBeFalsy();
    expect(approve(weekend,['ev-tempo-hard'])).toBe(weekend);
  });
  it('honours HYROX waitlists only on opt-in and rejects stale drafts', () => {
    const hyrox = seed.races[1].id;
    const h = askFor({...weekend,raceId:hyrox,profile:{...london.profile,areaId:'shoreditch'}},'Plan my weekend');
    expect(ids(h)).toEqual(['ev-hyrox-warmup','ev-hyrox-recovery']);
    expect(h.chats[race]).toEqual(weekend.chats[race]);
    h.chats[hyrox].excluded = [];
    expect(approve(h,ids(h)).saved['ev-hyrox-recovery']).toBe('waitlist');
    const expired = {...h,now:{day:'2027-05-10',time:'10:00'}};
    expect(approve(expired,ids(h))).toBe(expired);
    expect(approve({...h,chats:{[hyrox]:emptyChat()}},ids(h))).toMatchObject({saved:{}});
  });
});

it('treats a short reply as a draft selection, never a reservation', () => {
  const included = askFor(later,'Yes please');
  expect(included.chats[race].excluded).toEqual([]);
  expect(included.saved).toEqual({});
  expect(askFor(included,'No thanks').chats[race].excluded).toEqual(['ev-recovery']);
  expect(approve(included,ids(included)).saved['ev-recovery']).toBe('waitlist');
});

it('swaps a plan without dropping the other days', () => {
  expect(ids(askFor(weekend,'Swap coffee for recovery'))).toEqual([friday,'ev-pasta','ev-recovery']);
  expect(ids(askFor(weekend,'I’m free Saturday'))).toEqual(['ev-pasta']);
  expect(ids(askFor(weekend,'Keep Saturday free'))).not.toContain('ev-pasta');
});
