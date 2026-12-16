import { ClockDigits, WeekendBib } from '../components/WeekendKit';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, MapPin, X } from '@phosphor-icons/react';
import { EventTitle, LaneMark, Wordmark } from '../components/Brand';
import { RaceTimes } from '../components/RaceTimes';
import { WeekendCrowd } from '../components/WeekendCrowd';
import { TabBar } from '../components/TabBar';
import { ProposalSheet } from '../components/ProposalSheet';
import { bookingBlock, classify, type Timing } from '../agent/match';
import { addDays, minutesBetween, shortDate, weekday } from '../agent/time';
import { eventById, hostById } from '../data';
import type { EventItem } from '../data/types';
import { useStore } from '../state/store';
import s from './RaceHome.module.css';

const GROUPS: { id: Timing; label: string }[] = [
  { id: 'pre', label: 'Before the race' },
  { id: 'race-day', label: 'Race day' },
  { id: 'post', label: 'After the finish' },
];

export function RaceHome() {
  const { state, update, race, now, proposals } = useStore();
  const [open, setOpen] = useState(false);

  const [editing, setEditing] = useState(false);
  const finish = race.commitments.find(c => c.day === race.raceDay && !c.flexible)?.end;
  const plans = Object.keys(state.saved)
    .map((id) => eventById(id))
    .filter((e): e is EventItem => !!e && e.raceId === race.id)
    .sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));

  const nextPlan = plans.find(e =>
    state.saved[e.id] === 'confirmed' && !bookingBlock(e, race, { ...state, now })
  );

  const left = Math.max(minutesBetween(now, { day: race.raceDay, time: race.startTime }), 0);
  const days = Math.floor(left / 1440);
  const hours = Math.floor((left % 1440) / 60);

  const fresh = proposals.length;
  const waitlists = proposals.filter(p => p.event.going >= p.event.capacity).length;

  // The reminder: the day before a confirmed plan.
  const tomorrow = addDays(now.day, 1);
  const remind = plans.find((e) => e.day === tomorrow && state.saved[e.id] === 'confirmed' && !bookingBlock(e, race, { ...state, now }));
  const host = remind && hostById(remind.hostId);
  const meetShort = remind?.meetingPoint.split(', ').pop();

  let n = 0;
  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
          <span className="kd-label kd-num muted">{weekday(now.day)} {now.time}</span>
          <WeekendBib />
        </header>

        {remind && host && !state.reminderDismissed && (
          <div className={`enter ${s.reminder}`} role="status">
            <div className={s.reminderTop}>
              <span className="kd-label">Reminder — tomorrow</span>
              <button
                className="icon-btn"
                aria-label="Dismiss reminder"
                onClick={() => update((st) => ({ ...st, reminderDismissed: true }))}
              >
                <X weight="light" />
              </button>
            </div>
            <Link to={`/event/${remind.id}`} className={s.reminderText}>
              <span className="title kd-num">
                Tomorrow {remind.start} — {host.lead} meets you at {meetShort}.
              </span>
            </Link>
          </div>
        )}

        <div className="gutter">
          <p className="kd-label kd-num">
            {shortDate(race.raceDay)} · Race weekend
          </p>
          <h1 className={`headline ${s.name}`}>{race.name}</h1>
          <WeekendCrowd />
          <div className={s.count}>
            <p className="kd-stat">
              <ClockDigits value={days} />
              <span>{days === 1 ? 'day' : 'days'}</span>
            </p>
            <p className="kd-stat">
              <ClockDigits value={hours} />
              <span>{hours === 1 ? 'hour' : 'hours'}</span>
            </p>
            <button className={`body-s ${s.countNote}`} onClick={() => setEditing(true)} aria-haspopup="dialog">
              {weekday(race.raceDay)} {race.startTime}–{finish}<br />
              <u>Edit {race.type === 'hyrox' ? 'wave' : 'race'} times</u>
            </button>
          </div>
        </div>

        <button className={s.agent} onClick={() => setOpen(true)}>
          <LaneMark />
          <span className="body">
            {fresh > 0
              ? `Kudos found ${fresh} ${fresh === 1 ? 'plan' : 'plans'} for your weekend${waitlists ? ' · ' + waitlists + ' waitlist' + (waitlists > 1 ? 's' : '') : ''}`
              : 'No new plans fit right now.'}
          </span>
          <span className="kd-label">{fresh > 0 ? 'Review' : 'Open'}</span>
        </button>

        <div className="gutter">
          {plans.length === 0 ? (
            <div className="section">
              <p className="kd-label">Your weekend</p>
              <Link className={s.empty} to="/ask">
                <span className="title">{state.chats[race.id]?.turns.length ? 'Continue planning with Kudos' : 'Plan my weekend with Kudos'}</span>
                <ArrowUpRight className="ui-icon" />
              </Link>
            </div>
          ) : (
            GROUPS.map((g) => {
              const items = plans.filter((e) => classify(e, race) === g.id);
              if (!items.length) return null;
              return (
                <div key={g.id} className="section">
                  <p className="kd-label">{g.label}</p>
                  <ol className="kd-lanes">
                    {items.map((e) => {
                      n += 1;
                      const st = state.saved[e.id];
                      return (
                        <li key={e.id}>
                          <Link className={`lane-row ${e === nextPlan ? s.next : ''}`} to={`/event/${e.id}`}>
                            {e === nextPlan && <span className={`kd-label ${s.nextLabel}`}>Next up</span>}
                            <span className="kd-label kd-num">{String(n).padStart(2, '0')}</span>
                            <span className="t title">
                              <EventTitle title={e.title} italic={e.titleItalic} />
                              {e.day + e.start > now.day + now.time && bookingBlock(e, race, { ...state, now }) &&
                                <span className="body-s"> · Time clash</span>}
                            </span>
                            <span className="lane-row-end">
                              {e !== nextPlan && <span className="kd-label kd-label-muted kd-num">{weekday(e.day)} {e.start}</span>}
                              <span className={`kd-tag ${st === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`}>
                                {state.attended.includes(e.id) ? 'Attended' : st === 'confirmed' ? 'Confirmed' : 'Waitlist'}
                              </span>
                            </span>
                            {e === nextPlan && (
                              <span className={s.nextFacts}>
                                <span className="body kd-num"><Clock className="ui-icon" weight="light" aria-hidden="true" />{weekday(e.day)} {e.start}</span>
                                <span className="body-s"><MapPin className="ui-icon" weight="light" aria-hidden="true" />{e.meetingPoint}</span>
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })
          )}
          <div className={s.bottomSpace} />
        </div>
      </div>
      <TabBar />
      {editing && <RaceTimes onClose={() => setEditing(false)} />}
      {open && <ProposalSheet onClose={() => setOpen(false)} />}
    </>
  );
}
