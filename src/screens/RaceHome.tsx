import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, X } from '@phosphor-icons/react';
import { EventTitle, LaneMark, Wordmark } from '../components/Brand';
import { WeekendCrowd } from '../components/WeekendCrowd';
import { TabBar } from '../components/TabBar';
import { ProposalSheet } from '../components/ProposalSheet';
import { classify, type Timing } from '../agent/match';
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

  const plans = Object.keys(state.saved)
    .map((id) => eventById(id))
    .filter((e): e is EventItem => !!e && e.raceId === race.id)
    .sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));

  const nextPlan = plans.find(e =>
    state.saved[e.id] === 'confirmed' && !state.attended.includes(e.id) &&
    minutesBetween(now, { day: e.day, time: e.start }) >= 0
  );

  const left = Math.max(minutesBetween(now, { day: race.raceDay, time: race.startTime }), 0);
  const days = Math.floor(left / 1440);
  const hours = Math.floor((left % 1440) / 60);

  const fresh = proposals.filter((p) => !state.saved[p.event.id]).length;

  // The reminder: the day before a confirmed plan.
  const tomorrow = addDays(now.day, 1);
  const remind = plans.find((e) => e.day === tomorrow && state.saved[e.id] === 'confirmed');
  const host = remind && hostById(remind.hostId);
  const meetShort = remind?.meetingPoint.split(', ').pop();

  let n = 0;
  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
          <span className="kd-label kd-num muted">
            {weekday(now.day)} {now.time}
          </span>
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
          {race.id === 'london-marathon-2027' && <WeekendCrowd />}
          <div className={s.count}>
            <p className="kd-stat">
              {days}
              <span>{days === 1 ? 'day' : 'days'}</span>
            </p>
            <p className="kd-stat">
              {String(hours).padStart(2, '0')}
              <span>{hours === 1 ? 'hour' : 'hours'}</span>
            </p>
            <p className={`body-s muted ${s.countNote}`}>to the start, {race.startTime} on {weekday(race.raceDay)}</p>
          </div>
        </div>

        <button className={s.agent} onClick={() => setOpen(true)}>
          <LaneMark />
          <span className="body">
            {fresh > 0
              ? `Kudos found ${fresh} ${fresh === 1 ? 'plan' : 'plans'} for your weekend`
              : proposals.length > 0
                ? 'Kudos saved your plans. Nothing new right now.'
                : 'Kudos has nothing that fits yet.'}
          </span>
          <span className="kd-label">{fresh > 0 ? 'Review' : 'Open'}</span>
        </button>

        <div className="gutter">
          {plans.length === 0 ? (
            <div className="section">
              <p className="kd-label">Your weekend</p>
              <p className={`quote ${s.empty}`}>Nothing saved yet. Kudos asks before it books anything.</p>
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
                            </span>
                            <span className="lane-row-end">
                              {e !== nextPlan && <span className="kd-label kd-label-muted kd-num">{weekday(e.day)} {e.start}</span>}
                              <span className={`kd-tag ${st === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`}>
                                {st === 'confirmed' ? 'Confirmed' : 'Waitlist'}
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
      {open && <ProposalSheet onClose={() => setOpen(false)} />}
    </>
  );
}
