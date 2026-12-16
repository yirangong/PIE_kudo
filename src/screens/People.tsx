import { WeekendBib } from '../components/WeekendKit';
import { useEffect, useRef, useState } from 'react';
import { AthleteBoard } from '../components/AthleteBoard';
import { RunnerProfile } from '../components/RunnerProfile';
import { runners, type Runner } from '../data/runners';
import { sharedWeekends } from '../data/connections';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, UserCheck, ArrowLeft, ArrowUpRight } from '@phosphor-icons/react';
import { Avatar, LaneMark, Wordmark } from '../components/Brand';
import { TabBar } from '../components/TabBar';
import { raceNameFromId, seed } from '../data';
import { useStore } from '../state/store';
import s from './People.module.css';

export function People() {
  const { state, update, race } = useStore();
  const [event, setEvent] = useState('');
  const navigate = useNavigate();
  const fromExplore = useLocation().state?.fromExplore;
  const [selected, setSelected] = useState<Runner | null>(null);
  const [params] = useSearchParams();
  const board = useRef<HTMLElement>(null);
  const connections = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (params.get('view') === 'board') board.current?.scrollIntoView({ block: 'start' });
    if (params.get('view') === 'connections') connections.current?.scrollIntoView({ block: 'start' });
  }, [params]);

  const crew = runners.filter(r => seed.people.some(p => p.id === r.id))
    .map(runner => ({ runner, history: sharedWeekends(state.attended, runner.id) }))
    .filter(c => c.history.length)
    .sort((a, b) => Number(b.history[0].city === race.city) - Number(a.history[0].city === race.city));

  // "What brings people back": someone you ran with is racing your next race too.
  const nextRace = seed.user.upcomingRaces[0];
  const buddy = crew.find(({ runner }) => nextRace && runner.upcomingRaces.includes(nextRace))?.runner;
  const asked = buddy && state.asked.includes(buddy.id);

  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
          <WeekendBib />
        </header>
        <div className="gutter">
          <p className="kd-label">People</p>
          <h1 className={`headline ${s.title}`}>Your <em>crew</em></h1>
          <p className={`body-s muted ${s.intro}`}>People you’ve met on past race weekends.</p>
          <ol ref={connections} className={s.list} aria-label="Your crew">
            {crew.map(({runner, history}) => {
              const on = !!state.keepInTouch[runner.id];
              return (
                <li key={runner.id} className={s.person}>
                  <button className={s.profile} aria-haspopup="dialog" onClick={() => setSelected(runner)}>
                    <Avatar name={runner.name} large />
                    <span className={s.personText}>
                      <span className="title">{runner.name}</span>
                      <span className="body-s muted">{runner.homeCity}</span>
                    </span>
                    <ArrowUpRight className="ui-icon" aria-hidden="true" />
                  </button>
                  {history.map(w => (
                    <div key={w.date+w.event} className={s.memory}>
                      <span className="kd-label">{w.city} · {w.date}</span>
                      <span className="body-s">{w.event}</span>
                    </div>
                  ))}
                  <button className="kd-tag" aria-pressed={on} aria-label={`Keep in touch with ${runner.name}`}
                    onClick={() => update(st => ({ ...st, keepInTouch: { ...st.keepInTouch, [runner.id]: !on } }))}>
                    {on ? <UserCheck aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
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
          <section ref={board} className={s.board} aria-label="Full athlete board">
            {fromExplore && <button className="kd-btn kd-btn-text" onClick={() => navigate(-1)}>
              <ArrowLeft aria-hidden="true" /> Back to events
            </button>}
            <h2 className="title">London locals and visiting athletes</h2>
            <p className="body-s muted">{race.name} · Simulated weekend</p>
            <AthleteBoard event={event} onEventChange={setEvent} />
          </section>
          <div className={s.space} />
        </div>
      </div>
      <TabBar />
      {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
