import { useEffect, useRef, useState } from 'react';
import { AthleteBoard } from '../components/AthleteBoard';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, UserPlus, UserCheck } from '@phosphor-icons/react';
import { Avatar, LaneMark, Wordmark } from '../components/Brand';
import { TabBar } from '../components/TabBar';
import { eventById, raceNameFromId, seed } from '../data';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import s from './People.module.css';

export function People() {
  const { state, update, setDemoOpen } = useStore();
  const [event, setEvent] = useState('');
  const [params] = useSearchParams();
  const board = useRef<HTMLElement>(null);
  const connections = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (params.get('view') === 'board') board.current?.scrollIntoView({ block: 'start' });
    if (params.get('view') === 'connections') connections.current?.scrollIntoView({ block: 'start' });
  }, [params]);

  const hasBoard = state.raceId === seed.user.raceId;
  const attended = state.attended.map((id) => eventById(id)).filter(Boolean);
  const people = seed.people.filter((p) => p.eventIds.some((id) => state.attended.includes(id)));
  const first = attended[0];

  // "What brings people back": someone you ran with is racing your next race too.
  const nextRace = seed.user.upcomingRaces[0];
  const buddy = people.find((p) => nextRace && p.upcomingRaces.includes(nextRace));
  const asked = buddy && state.asked.includes(buddy.id);

  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
        </header>
        <div className="gutter">
          {!first ? (
            <>
              <p className="kd-label">People</p>
              <h1 className={`headline ${s.title}`}>
                The people <em>you run with</em>
              </h1>
              {!hasBoard && <>
                <p className={`quote muted ${s.empty}`}>
                  After your first plan, the people you met show up here.
                </p>
                <Link className={`kd-btn ${s.explore}`} to="/explore">Explore weekend plans <ArrowRight className="ui-icon" weight="light" aria-hidden="true" /></Link>
                <button className={`kd-btn kd-btn-text ${s.demo}`} onClick={() => setDemoOpen(true)}>
                  Demo controls
                </button>
              </>}
            </>
          ) : (
            <>
              <p className="kd-label kd-num">
                From your {first.format === 'shakeout' ? 'shakeout' : 'plan'} — {shortDate(first.day)}
              </p>
              <h1 className={`headline ${s.title}`}>
                Who would you <em>run with again?</em>
              </h1>
              <ol ref={connections} className={`kd-lanes ${s.list}`}>
                {people.map((p) => {
                  const on = !!state.keepInTouch[p.id];
                  return (
                    <li key={p.id} className={s.person}>
                      <Avatar name={p.name} large />
                      <span className={s.personText}>
                        <span className="title">{p.name}</span>
                        <span className="body-s muted">{p.homeCity}</span>
                      </span>
                      <button
                        className="kd-tag"
                        aria-pressed={on}
                        aria-label={`Keep in touch with ${p.name}`}
                        onClick={() =>
                          update((st) => ({ ...st, keepInTouch: { ...st.keepInTouch, [p.id]: !on } }))
                        }
                      >
                        {on ? <UserCheck className="ui-icon" weight="light" aria-hidden="true" /> : <UserPlus className="ui-icon" weight="light" aria-hidden="true" />}
                        {on ? 'Keeping in touch' : 'Keep in touch'}
                      </button>
                    </li>
                  );
                })}
              </ol>

              {buddy && (
                <section className={`kd-proposal ${s.prompt}`} aria-label="Kudos suggestion">
                  <div className="kd-proposal-who">
                    <LaneMark />
                    <span className="kd-label">Kudos noticed</span>
                  </div>
                  <h3>
                    {buddy.name} is racing {raceNameFromId(nextRace).split(' ')[0]} <em>too.</em>
                  </h3>
                  <p>Plan a shakeout together? Kudos asks {buddy.name} first and tells you the answer.</p>
                  <div className={s.promptAction}>
                    {asked ? (
                      <span className="body-s" role="status">
                        Kudos asked {buddy.name}. You'll see the answer here.
                      </span>
                    ) : (
                      <button
                        className="kd-btn"
                        onClick={() => update((st) => ({ ...st, asked: [...st.asked, buddy.id] }))}
                      >
                        Ask {buddy.name}
                      </button>
                    )}
                  </div>
                </section>
              )}
            </>
          )}
          {hasBoard && <section ref={board} className={s.board} aria-label="Full athlete board">
            <h2 className="title">Running London with you</h2>
            <p className="body-s muted">London Marathon · Simulated weekend</p>
            <AthleteBoard event={event} onEventChange={setEvent} />
          </section>}
          <div className={s.space} />
        </div>
      </div>
      <TabBar />
    </>
  );
}
