import raw from './seed.json';
import type { EventItem, Host, Race, Seed, Sponsor } from './types';

export const seed = raw as unknown as Seed;

export const raceById = (id: string): Race =>
  seed.races.find((r) => r.id === id) ?? seed.races[0];

export const hostById = (id: string): Host | undefined =>
  seed.hosts.find((h) => h.id === id);

export const sponsorById = (id?: string): Sponsor | undefined =>
  id ? seed.sponsors.find((s) => s.id === id) : undefined;

export const eventById = (id?: string): EventItem | undefined =>
  seed.events.find((e) => e.id === id);

export const eventsForRace = (raceId: string): EventItem[] =>
  seed.events
    .filter((e) => e.raceId === raceId)
    .sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));

/** The preference tags the athlete can pick, in the spec's order. */
export const TAGS: { id: string; label: string }[] = [
  { id: 'shakeout', label: 'Shakeout' },
  { id: 'warm-up', label: 'Warm-up' },
  { id: 'carb-load-dinner', label: 'Carb-load dinner' },
  { id: 'coffee-after', label: 'Coffee after' },
  { id: 'recovery', label: 'Recovery' },
];

/** "berlin-marathon-2027" -> "Berlin Marathon" */
export const raceNameFromId = (id: string): string =>
  seed.races.find((r) => r.id === id)?.name ??
  id
    .replace(/-\d{4}$/, '')
    .split('-')
    .map((w) => w === 'hyrox' ? 'HYROX' : w[0].toUpperCase() + w.slice(1))
    .join(' ');
