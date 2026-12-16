export interface Commitment {
  label: string;
  day: string;
  start: string;
  end: string;
  flexible: boolean;
}

export interface Race {
  id: string;
  name: string;
  type: string;
  city: string;
  raceDay: string;
  startTime: string;
  commitments: Commitment[];
}

export interface Area {
  id: string;
  name: string;
}

export interface Host {
  id: string;
  name: string;
  kind: string;
  lead: string;
  welcomeScore: number;
  photo: string;
}

export interface Sponsor {
  id: string;
  name: string;
  offer: string;
}

export interface Prompt {
  q: string;
  a: string;
}

export interface EventItem {
  id: string;
  raceId: string;
  hostId: string;
  sponsorId?: string;
  title: string;
  titleItalic: string;
  format: string;
  tags: string[];
  day: string;
  start: string;
  end: string;
  meetingPoint: string;
  distanceKm: number;
  paceMin: string | null;
  paceMax: string | null;
  noDrop: boolean;
  capacity: number;
  going: number;
  goingSolo: number;
  waitlist: boolean;
  price: number;
  walkMinutes: Record<string, number>;
  prompts: Prompt[];
  photo: string;
}

export interface Person {
  sports: string[];
  solo: boolean;
  history: string;
  openTo: string;
  bio: string;
  id: string;
  name: string;
  homeCity: string;
  eventIds: string[];
  upcomingRaces: string[];
}

export interface Seed {
  races: Race[];
  areas: Area[];
  user: {
    name: string;
    homeCity: string;
    raceId: string;
    areaId: string;
    easyPace: string;
    goalPace: string;
    tags: string[];
    social: string;
    upcomingRaces: string[];
  };
  hosts: Host[];
  sponsors: Sponsor[];
  events: EventItem[];
  people: Person[];
}
