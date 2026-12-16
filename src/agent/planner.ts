import { bookingBlock, check } from './match';
import { addDays, weekday } from './time';
import { eventsForRace, seed } from '../data';
import { sharedWeekends } from '../data/connections';
import { runners } from '../data/runners';
import { activeRace, reserve, type DemoState } from '../state/store';

export interface Rules {
  off: string[];
  skip: string[];
  only: string[];
  finish?: string;
  area?: string;
  arrival?: string;
  day?: string;
  free?: boolean;
  small?: boolean;
  solo?: boolean;
  crew?: string;
  walk?: number;
  later?: boolean;
  prioritize?: string[];
}

export interface Conversation {
  rules: Rules;
  turns: { request: string; reply: string; items: string[] }[];
  previous: string[];
  excluded: string[];
  saved?: string[];
  planned?: boolean;
}

export function emptyChat(): Conversation {
  return { rules: { off: [], skip: [], only: [] }, turns: [], previous: [], excluded: [] };
}

export function crewFor(state: DemoState) {
  return runners.filter(r => seed.people.some(p => p.id === r.id))
    .map(runner => ({ runner, history: sharedWeekends(state.attended, runner.id) }))
    .filter(c => c.history.length)
    .sort((a,b) => Number(!!state.keepInTouch[b.runner.id]) - Number(!!state.keepInTouch[a.runner.id]));
}

const activities: [string, RegExp][] = [
  ['shakeout', /\b(shake[ -]?out|jog|easy run|run|running)\b/],
  ['warm-up', /\b(warm[ -]?up|primer|sled)\b/],
  ['carb-load', /\b(pasta|dinner|carb[ -]?load(?:ing)?|food)\b/],
  ['meetup', /\b(coffee|cafe|café|latte)\b/],
  ['recovery', /\b(recovery|recover|stretch(?:ing)?|yoga)\b/],
];

const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
function dayName(date: string) {
  const name = days.find(d => d.startsWith(weekday(date).toLowerCase()))!;
  return name[0].toUpperCase() + name.slice(1);
}

const normalize = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/-/g,' ');
const offWords = /\b(skip|avoid|off|stay in|rest|no|free|clear|nothing|busy|cant|unavailable|out|quiet|remove|rather not)\b/;

// A bounded language of weekend requests. Unrecognised messages leave the draft alone.
export function interpret(text: string, state: DemoState, prior: Rules): Rules | string {
  const q = normalize(text);
  const race = activeRace(state);
  const reset = /start over|reset|clear (my |the )?preferences/.test(q);
  const r = reset ? emptyChat().rules : { ...prior };
  const whole = /weekend|surprise|itinerary|full plan|all plans|plan my|replan|something else|show everything/.test(q);
  let known = reset || whole;
  if (whole) { r.only = []; r.day = undefined; r.crew = undefined; r.prioritize = undefined; }
  if (/\b(cancel|book|confirm|reserve|send|save)\b/.test(q) && !/\b(dont|do not)\b/.test(q))
    return 'Use Review plan to approve new spots. To cancel a saved plan, open it on Weekend. Nothing has changed.';

  const finish = q.match(/\b(?:finish(?:ing)?|done|end(?:ing)?|cross the line)\b[^\d.,;]{0,32}(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b(?![:.]\d|\s*(?:min|hour))/);
  if (finish) {
    let hour = Number(finish[1]);
    if (hour > 23 || (finish[3] && (hour > 12 || hour === 0)) || Number(finish[2]) > 59)
      return 'What time will you finish? Try “Finish at 16:30”.';
    if (finish[3] === 'am' && hour === 12) hour = 0;
    if ((finish[3] === 'pm' || (!finish[3] && hour >= 1 && hour <= 8)) && hour < 12) hour += 12;
    const time = String(hour).padStart(2,'0') + ':' + (finish[2] ?? '00');
    if (time <= race.startTime) return 'That finish is before your start. Try a later time, like 16:30.';
    r.finish = time;
    known = true;
  }
  const area = seed.areas.find(a => q.includes(normalize(a.name)));
  if (area) { r.area = area.id; known = true; }
  const walk = q.match(/(\d{1,2})\s*(?:min(?:ute)?s?)\s*(?:walk|away|on foot)/);
  if (walk || /closer(?! (?:to )?\d)|near (my |the )?hotel/.test(q)) {
    r.walk = walk ? Number(walk[1]) : 10;
    known = true;
  }
  const arrival = q.match(/(?:arriv\w*|land\w*|get in)[^,.;]{0,26}?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?: (morning|afternoon|evening|night))?/);
  if (arrival) {
    const date = Array.from({length: 7}, (_,i) => addDays(race.raceDay,i-5)).find(d => weekday(d).toLowerCase() === arrival[1].slice(0,3));
    r.arrival = date + (arrival[2] === 'afternoon' ? '12:00' : /evening|night/.test(arrival[2]) ? '18:00' : '00:00');
    known = true;
  }
  for (const day of days) {
    const short = day.slice(0,3);
    const part = q.split(/[,.;]|\band\b|\bbut\b/).find(s => new RegExp('\\b(' + day + '|' + short + ')\\b').test(s));
    if (!part || arrival?.[1] === day || /racing|race is|finish/.test(part) && !offWords.test(part)) continue;
    if (/im free|i am free|im available|i am available/.test(part)) {
      r.off = r.off.filter(d => d !== short);
      r.day = short;
    } else if (/back in|works again|include|available again|add back/.test(part)) {
      r.off = r.off.filter(d => d !== short);
      r.day = undefined;
    } else if (offWords.test(part) && !/free (events|plans|activities)/.test(part)) {
      r.off = [...new Set([...r.off, short])];
      if (r.day === short) r.day = undefined;
    } else if (!whole) r.day = short;
    known = true;
  }
  if (/small|few people|just a few|quiet company/.test(q)) { r.small = true; known = true; }
  if (/more the merrier|any (group|size)|bigger|larger/.test(q)) { r.small = false; known = true; }
  if (/solo|meet (some |other )?(people|runners|athletes)|make friends|meet someone/.test(q)) { r.solo = true; known = true; }
  if (/free only|only free|free (plans|events|activities|options)|no cost|no paid|budget|^free$/.test(q)) { r.free = true; known = true; }
  if (/no (early |more )?mornings|sleep in|later in the day/.test(q)) { r.later = true; known = true; }
  const friend = crewFor(state).find(({runner, history}) =>
    q.split(/[^a-z]+/).includes(runner.name.split(' ')[0].toLowerCase()) || history.some(w => q.includes(w.city.toLowerCase()) && w.city !== race.city));
  if (friend || /my crew|reconnect|know here|past connections|familiar face|already know|met before|who do i know|anyone i know|friends from/.test(q)) {
    r.crew = friend?.runner.id ?? 'any';
    r.only = [];
    r.day = undefined;
    known = true;
  }
  const wanted: string[] = [];
  for (const [format, pattern] of activities) {
    const hit = q.match(pattern);
    if (!hit) continue;
    const before = q.slice(0,hit.index);
    if (/\b(no|not|skip|remove|avoid|drop|without|dont want|cut|instead of|replace|swap) (the |a |any )?$/.test(before)) {
      r.skip = [...new Set([...r.skip, format])];
      r.only = r.only.filter(f => f !== format);
    } else {
      wanted.push(format);
      r.skip = r.skip.filter(f => f !== format);
    }
    known = true;
  }
  if (wanted.length) {
    const add = /\b(add|also|plus|too|instead of|replace|swap)\b/.test(q) && state.chats[state.raceId]?.planned;
    r.prioritize = add ? wanted : undefined;
    r.only = add && !r.only.length ? [] : [...new Set([...(add ? r.only : []), ...wanted])];
    if (!friend && !/together|with (her|him|them)|my crew/.test(q)) r.crew = undefined;
    if (!days.some(d => q.includes(d))) r.day = undefined;
  }
  if (/try something else|another option|different plan/.test(q)) {
    const previous = state.chats[state.raceId];
    const items = previous?.turns[previous.turns.length-1]?.items ?? [];
    const alternative = items[items.length-1];
    const last = seed.events.find(e => e.id === alternative);
    if (last) r.skip = [...new Set([...r.skip, last.format])];
    r.only = [];
    known = true;
  }
  if (!known) return 'Try a plan, a person or a time. For example, “Coffee with Amara”, “Keep Saturday free” or “I’ll finish at 16:30”.';
  return r;
}

function applyDraft(state: DemoState, r: Rules): DemoState {
  const race = activeRace(state);
  return { ...state,
    profile: r.area ? { ...state.profile, areaId: r.area } : state.profile,
    raceTimes: r.finish ? { ...state.raceTimes, [race.id]: { start: race.startTime, end: r.finish } } : state.raceTimes,
  };
}

export function buildPlan(state: DemoState, rules: Rules) {
  const draft = applyDraft(state, rules);
  const race = activeRace(draft);
  const area = seed.areas.find(a => a.id === draft.profile.areaId)!;
  const finish = race.commitments.find(c => !c.flexible && c.day === race.raceDay)!.end;
  const now = state.now ?? { day: addDays(race.raceDay,-4), time: '09:00' };
  const all = eventsForRace(race.id);
  const crew = crewFor(state);
  const saved = all.filter(e => state.saved[e.id] && e.day+e.start > now.day+now.time && !state.attended.includes(e.id));
  const blocked = new Map<string,string>();
  const options = all.flatMap(e => {
    const day = weekday(e.day).toLowerCase();
    const friends = crew.filter(c => c.runner.events.includes(e.id));
    const verdict = check(draft.profile, e, race, state.declined);
    const reason = bookingBlock(e,race,{...state,now}) ||
      (rules.off.includes(day) && weekday(e.day) + ' kept free') ||
      (rules.arrival && e.day+e.start < rules.arrival && 'Before you arrive') ||
      (rules.skip.includes(e.format) && 'Skipped at your request') ||
      (rules.free && e.price && 'Paid event') ||
      (rules.small && e.capacity > 16 && 'Larger group') ||
      (rules.later && e.start < '10:00' && 'Early start') ||
      (rules.walk != null && e.walkMinutes[area.id] > rules.walk && 'Too far to walk') ||
      (!verdict.ok && verdict.reason);
    if (reason) blocked.set(e.id,reason.replace(/\.$/, ''));
    if (reason || !verdict.ok || state.saved[e.id] ||
        (rules.day && day !== rules.day) || (rules.only.length && !rules.only.includes(e.format)) ||
        (rules.crew && !friends.some(c => rules.crew === 'any' || rules.crew === c.runner.id)) ||
        (rules.solo && !e.goingSolo) ||
        saved.some(s => s.day === e.day && s.start < e.end && e.start < s.end)) return [];
    const wait = e.going >= e.capacity;
    const score = verdict.score + (rules.prioritize?.includes(e.format) ? 20 : 0) + (friends.length ? 2 : 0) + (rules.solo ? e.goingSolo / e.going : 0) - (wait ? 10 : 0);
    const reasonToGo = e.distanceKm ? verdict.reasons.slice(0,2).join(', ') :
      e.format === 'meetup' && e.day === race.raceDay ? 'after your ' + finish + ' finish' : verdict.reasons[0];
    return [{ event: e, friends, wait, score, reason: reasonToGo }];
  });
  const picks = options.sort((a,b) => b.score-a.score).filter((item,i,sorted) =>
    sorted.findIndex(other => other.event.day === item.event.day) === i)
    .slice(0,3).sort((a,b) => a.event.day.localeCompare(b.event.day));
  return { race, area, finish, picks, blocked, saved, crew };
}

export function ask(state: DemoState, request: string): Conversation {
  const chat = state.chats[state.raceId] ?? emptyChat();
  const answer = normalize(request).trim();
  const yes = /^(yes|yep|sure|yeah|please|include (the )?waitlist|join (the )?waitlist)(,? please)?[!.]?$/.test(answer);
  const no = /^(no|no thanks|no thank you|skip (the )?waitlist)[!.]?$/.test(answer);
  if (chat.planned && !chat.saved && (yes || no)) {
    const picks = buildPlan(state,chat.rules).picks;
    const wait = picks.find(p => p.wait);
    if (wait) {
      const rest = chat.excluded.filter(id => id !== wait.event.id);
      const reply = yes ? 'Waitlist included in the draft. Review it before joining.' : 'Waitlist left out. Your other choices are unchanged.';
      const items = picks.map(p => p.event.id);
      return { ...chat, excluded: yes ? rest : [...rest,wait.event.id], turns: [...chat.turns,{request,reply,items}] };
    }
  }
  const rules = interpret(request,state,chat.rules);
  const prior = chat.planned && !chat.saved ? buildPlan(state,chat.rules).picks.map(p => p.event.id) : [];
  if (typeof rules === 'string') {
    return { ...chat, turns: [...chat.turns, { request, reply: rules, items: [] }] };
  }
  const plan = buildPlan(state,rules);
  const items = plan.picks.map(p => p.event.id);
  const removed = prior.filter(id => !items.includes(id));
  const changes = removed.map(id => {
    const e = seed.events.find(e => e.id === id)!;
    const reason = plan.blocked.get(id);
    if (reason?.includes('overlaps')) return `${e.title} starts at ${e.start}, before your ${plan.finish} finish.`;
    if (reason?.includes('kept free')) return `${e.title} is out. ${dayName(e.day)} is yours.`;
    return reason ? e.title + ' · ' + reason : e.title + ' is out of this draft.';
  });
  const friend = plan.crew.find(c => rules.crew === c.runner.id);
  const familiar = friend ?? plan.picks.flatMap(p => p.friends)[0] ?? (rules.crew === 'any' ? plan.crew[0] : undefined);
  const history = familiar?.history[familiar.history.length-1];
  const familiarName = familiar?.runner.name.split(' ')[0];
  const shared = plan.picks.find(p => p.friends.includes(familiar));
  const reunion = familiar && eventsForRace(plan.race.id).find(e => familiar.runner.events.includes(e.id));
  const context = reunion && plan.blocked.get(reunion.id);
  const memory = familiar && history ? `Remember ${familiarName} from ${history.city}? ` +
    (shared ? `You could meet again on ${dayName(shared.event.day)}.` :
      reunion && context ? `${familiarName} is on the list for ${reunion.title} at ${reunion.start}. ${context}.` :
      reunion && state.saved[reunion.id] ? `You both have ${reunion.title} on your weekend.` :
      `You met at the ${history.event.toLowerCase()}.`) : '';
  const intro = rules.small && !chat.rules.small ? 'Keeping it small. Each group has at most 16 spots.' : prior.length ? 'Here’s the new lineup.' : rules.solo ? 'Coming solo? You’ll have company.' :
    rules.only.length === 1 ? 'Let’s see what fits.' : items.length > 1 ? 'One plan a day. Plenty of room to breathe.' : 'Here’s what fits.';
  const alternative = plan.picks.find(p => p.wait && !prior.includes(p.event.id));
  const fallback = alternative ? `${dayName(alternative.event.day)}’s ${alternative.event.title.toLowerCase()} is full. Want the waitlist?` : '';
  const reply = [intro, ...changes, memory, fallback,
    !items.length ? 'No new matches fit. Try changing a preference or starting over.' : ''].filter(Boolean).join('\n');
  const excluded = plan.picks.filter(p => prior.includes(p.event.id) ? chat.excluded.includes(p.event.id) : p.wait)
    .map(p => p.event.id);
  return { rules, turns: [...chat.turns,{request,reply,items}], previous: prior, planned: true, excluded };
}

// The review sheet is the only caller that can commit a draft.
export function approve(state: DemoState, ids: string[]): DemoState {
  const chat = state.chats[state.raceId];
  if (!chat?.planned || chat.saved) return state;
  const plan = buildPlan(state,chat.rules);
  const allowed = plan.picks.filter(p => ids.includes(p.event.id) && !chat.excluded.includes(p.event.id));
  if (allowed.length !== ids.length || (!ids.length && !chat.rules.finish && !chat.rules.area)) return state;
  const next = allowed.reduce((s,p) => reserve(s,p.event), applyDraft(state,chat.rules));
  const updated = { ...chat, saved: ids, rules: { ...chat.rules, finish: undefined, area: undefined } };
  return { ...next, chats: { ...next.chats, [state.raceId]: updated } };
}
