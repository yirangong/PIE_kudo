import { shortDate } from '../agent/time';
import { Barbell, CalendarBlank, Coffee, ForkKnife, PersonSimpleTaiChi, SneakerMove, type Icon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EventTitle, Wordmark } from '../components/Brand';
import { RunnersLink } from '../components/RunnersLink';
import { TabBar } from '../components/TabBar';
import { bookingBlock } from '../agent/match';
import { kickerFor } from '../components/Kicker';
import { TAGS, eventsForRace } from '../data';
import { useStore } from '../state/store';
import s from './Explore.module.css';

const activityIcons: Record<string, Icon> = {
  shakeout: SneakerMove,
  workout: Barbell,
  'carb-load': ForkKnife,
  meetup: Coffee,
  recovery: PersonSimpleTaiChi,
  'warm-up': Barbell,
};

const FILTERS = [...TAGS, { id: 'workout', label: 'Workout' }];

export function Explore() {
  const { state, race, now } = useStore();
  const [on, setOn] = useState<string[]>([]);
  const all = [...eventsForRace(race.id)].sort((a,b) => (a.day+a.start).localeCompare(b.day+b.start));
  const shown = on.length ? all.filter((e) => e.tags.some((t) => on.includes(t))) : all;

  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
        </header>
        <div className="gutter">
          <p className="kd-label">{race.name} — race weekend</p>
          <h1 className={`headline ${s.title}`}>
            Every plan <em>this weekend</em>
          </h1>
          <RunnersLink />
          <div className={s.filters} role="group" aria-label="Filter by type">
            {FILTERS.filter(f => all.some(e => e.tags.includes(f.id))).map((f) => (
              <button
                key={f.id}
                className="kd-tag"
                aria-pressed={on.includes(f.id)}
                onClick={() => setOn(on.includes(f.id) ? on.filter((x) => x !== f.id) : [...on, f.id])}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="kd-label muted kd-num" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'plan' : 'plans'}
          </p>
          {shown.length === 0 ? (
            <p className={`quote muted ${s.empty}`}>Nothing like that this weekend. Try another filter.</p>
          ) : (
            <ol className={`kd-lanes ${s.list}`}>
              {shown.map((e, n) => {
                const ActivityIcon = activityIcons[e.format] ?? CalendarBlank;
                const st = state.saved[e.id];
                const block = bookingBlock(e, race, { ...state, now });
                const full = e.going >= e.capacity;
                return (
                  <li key={e.id}>
                    {shown[n-1]?.day !== e.day && <h2 className={s.day}>{shortDate(e.day)}</h2>}
                    <Link className="lane-row" to={`/event/${e.id}`}>
                      <span className={s.activity}>
                        <ActivityIcon className="ui-icon" weight="light" aria-hidden="true" />
                        <span className="kd-label kd-num muted">{String(n + 1).padStart(2, '0')}</span>
                      </span>
                      <span className={s.rowMain}>
                        <span className="t title">
                          <EventTitle title={e.title} italic={e.titleItalic} />
                        </span>
                        <span className="kd-label kd-label-muted kd-num">{kickerFor(e, race)}</span>
                      </span>
                      <span className="lane-row-end">
                        {block ? (
                          <span className="kd-label muted">{state.attended.includes(e.id) ? 'Attended' : e.day + e.start <= now.day + now.time ? 'Started' : full && !e.waitlist ? 'Full' : 'Time clash'}</span>
                        ) : st ? (
                          <span className={`kd-tag ${st === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`}>
                            {st === 'confirmed' ? 'Confirmed' : 'Waitlist'}
                          </span>
                        ) : full ? (
                          <span className="kd-label kd-label-muted">Full — waitlist</span>
                        ) : (
                          <span className="kd-label kd-label-muted kd-num">{e.capacity - e.going} left</span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
          <div className={s.space} />
        </div>
      </div>
      <TabBar />
    </>
  );
}
