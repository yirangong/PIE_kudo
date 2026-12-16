import type { Conversation } from '../agent/planner';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { seed, raceById, eventsForRace } from '../data';
import { shakeout } from '../data/runners';
import type { Race, EventItem } from '../data/types';
import { bookingBlock, match, type Boost, type Profile, type Proposal, type Social } from '../agent/match';
import { addDays } from '../agent/time';

const KEY = 'kudos:v1';

export type SaveStatus = 'confirmed' | 'waitlist';
export type ThemePref = 'system' | 'light' | 'dark';

export interface DemoState {
  chats: Record<string, Conversation>;
  raceTimes: Record<string, { start: string; end: string }>;
  coffeeInvites: Record<string, 'pending' | 'accepted' | 'declined'>;
  meetup: 'none' | 'pending' | 'accepted' | 'declined';
  v: 1;
  onboarded: boolean;
  raceId: string;
  profile: Profile;
  declined: string[];
  saved: Record<string, SaveStatus>;
  /** Demo clock override; null means "4 days before the race, 09:00". */
  now: { day: string; time: string } | null;
  attended: string[];
  keepInTouch: Record<string, boolean>;
  asked: string[];
  theme: ThemePref;
  lastAdjust: { boost: Boost; prevIds: string[] } | null;
  reminderDismissed: boolean;
}

export function initialState(): DemoState {
  return {
    chats: {},
    raceTimes: {},
    coffeeInvites: {},
    meetup: 'none',
    v: 1,
    onboarded: false,
    raceId: seed.user.raceId,
    profile: {
      areaId: seed.user.areaId,
      easyPace: seed.user.easyPace,
      tags: [...seed.user.tags],
      social: seed.user.social as Social,
      boosts: [],
    },
    declined: [],
    saved: {},
    now: null,
    attended: [],
    keepInTouch: {},
    asked: [],
    theme: 'light',
    lastAdjust: null,
    reminderDismissed: false,
  };
}

export function activeRace(state: DemoState): Race {
  const race = raceById(state.raceId);
  const times = state.raceTimes[race.id];
  if (!times) return race;
  return {
    ...race, startTime: times.start,
    commitments: race.commitments.map(c =>
      !c.flexible && c.day === race.raceDay ? { ...c, ...times } : c),
  };
}

export function reserve(state: DemoState, event: EventItem): DemoState {
  const race = activeRace(state);
  const now = state.now ?? { day: addDays(race.raceDay, -4), time: '09:00' };
  if (state.saved[event.id] || bookingBlock(event, race, { ...state, now })) return state;
  const status = event.going >= event.capacity ? 'waitlist' : 'confirmed';
  return {
    ...state, saved: { ...state.saved, [event.id]: status },
    declined: state.declined.filter(id => id !== event.id),
    reminderDismissed: status === 'confirmed' ? false : state.reminderDismissed,
    lastAdjust: null,
  };
}

export function withdraw(state: DemoState, event: EventItem): DemoState {
  if (!state.saved[event.id] || state.attended.includes(event.id) ||
      (state.now && event.day + event.start <= state.now.day + state.now.time)) return state;
  const saved = { ...state.saved };
  delete saved[event.id];
  return {
    ...state, saved, declined: [...state.declined, event.id],
    meetup: event.id === shakeout ? 'none' : state.meetup,
    lastAdjust: null,
  };
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.v === 1) return { ...initialState(), ...parsed };
    }
  } catch {
    /* a broken entry just means a fresh demo */
  }
  return initialState();
}

export function clearStoredDemo() {
  localStorage.removeItem(KEY);
}

interface Store {
  state: DemoState;
  update: (fn: (s: DemoState) => DemoState) => void;
  reset: () => void;
  race: Race;
  now: { day: string; time: string };
  /** Only fresh, actionable plans. */
  proposals: Proposal[];
  demoOpen: boolean;
  setDemoOpen: (open: boolean) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(load);
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Theme: follow the system unless the demo menu picked one.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const t = state.theme === 'system' ? (mq.matches ? 'dark' : 'light') : state.theme;
      document.documentElement.dataset.theme = t;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.theme]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => setState(fn), []);
  const reset = useCallback(() => setState(initialState()), []);

  const race = activeRace(state);
  const now = state.now ?? { day: addDays(race.raceDay, -4), time: '09:00' };
  const proposals = match(state.profile, eventsForRace(race.id), race, state.declined, { ...state, now });

  const value = { state, update, reset, race, now, proposals, demoOpen, setDemoOpen };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
