import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EventTitle, Wordmark } from '../components/Brand';
import { TabBar } from '../components/TabBar';
import { kickerFor } from '../components/Kicker';
import { TAGS, eventsForRace } from '../data';
import { useStore } from '../state/store';
import s from './Explore.module.css';

const FILTERS = [...TAGS, { id: 'workout', label: 'Workout' }];

export function Explore() {
  const { state, race } = useStore();
  const [on, setOn] = useState<string[]>([]);
  const all = eventsForRace(race.id);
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
          {race.id === 'london-marathon-2027' && <p><Link className="kd-btn kd-btn-text" to="/runners">240 runners · Simulated weekend</Link></p>}
          <div className={s.filters} role="group" aria-label="Filter by type">
            {FILTERS.map((f) => (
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
                const st = state.saved[e.id];
                const full = e.going >= e.capacity;
                return (
                  <li key={e.id}>
                    <Link className="lane-row" to={`/event/${e.id}`}>
                      <span className="kd-label kd-num">{String(n + 1).padStart(2, '0')}</span>
                      <span className={s.rowMain}>
                        <span className="t title">
                          <EventTitle title={e.title} italic={e.titleItalic} />
                        </span>
                        <span className="kd-label kd-label-muted kd-num">{kickerFor(e, race)}</span>
                      </span>
                      <span className="lane-row-end">
                        {st ? (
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
