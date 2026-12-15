import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Clock, MapPin } from '@phosphor-icons/react';
import { Avatar, Wordmark } from '../components/Brand';
import { runners, shakeout } from '../data/runners';
import { eventsForRace, seed } from '../data';
import { useStore } from '../state/store';
import { TabBar } from '../components/TabBar';
import s from './Runners.module.css';

const priya = seed.people.find(person => person.id === 'priya')!;
const shakeoutUrl = '/runners?event=' + shakeout;

function Meetup({ asPriya }: { asPriya: boolean }) {
  const { state, update } = useStore();
  const status = state.meetup;
  const confirmed = state.saved[shakeout] === 'confirmed';
  const companion = asPriya ? seed.user : priya;
  const pace = asPriya ? state.profile.easyPace : runners.find(runner => runner.id === priya.id)!.pace;

  return (
    <section className={s.meetup} aria-label="Shakeout meetup">
      <p className="kd-label muted">Regent’s Park · Friday shakeout</p>
      <div className={s.profile}>
        <Avatar name={companion.name} large />
        <div>
          <h2 className="title">{asPriya ? 'An invitation from Sofia' : 'Meet Priya at the gate'}</h2>
          <p className="body-s muted">{companion.homeCity} · {pace} /km · Arriving solo</p>
        </div>
      </div>

      {status === 'none' && (confirmed ? (
        <button className="kd-btn kd-btn-lane kd-btn-block" onClick={() => update(st => ({ ...st, meetup: 'pending' }))}>
          Ask Priya to meet before the run
        </button>
      ) : (
        <Link className="kd-btn kd-btn-block" to={'/event/' + shakeout}>Save a spot to meet Priya</Link>
      ))}

      {status !== 'none' && (
        <div className={s.message}>
          <Avatar name={seed.user.name} />
          <div><p className="kd-label">Sofia</p><p className="quote">Want to meet five minutes before the group starts?</p></div>
        </div>
      )}
      {status === 'pending' && (asPriya ? (
        <div className={s.actions}>
          <button className="kd-btn kd-btn-lane" onClick={() => update(st => ({ ...st, meetup: 'accepted' }))}>Yes, meet at the gate</button>
          <button className="kd-btn kd-btn-text" onClick={() => update(st => ({ ...st, meetup: 'declined' }))}>Decline invitation</button>
        </div>
      ) : (
        <p className={s.status} role="status"><Clock className="ui-icon" weight="light" aria-hidden="true" />Waiting for Priya’s reply.</p>
      ))}
      {(status === 'accepted' || status === 'declined') && (
        <div className={s.message} role="status">
          <Avatar name={priya.name} />
          <div>
            <p className="kd-label">Priya · {status === 'accepted' ? 'Meetup confirmed' : 'Invitation declined'}</p>
            {status === 'accepted' ? (
              <><p className={s.status}><MapPin className="ui-icon" weight="light" aria-hidden="true" />Fri 07:25 · Hanover Gate</p><p className="quote">Green cap!</p></>
            ) : <p className="body-s">See you with the group.</p>}
          </div>
        </div>
      )}
      {status !== 'none' && (
        <div className={s.demo}>
          <Link className="kd-btn kd-btn-text" to={shakeoutUrl + (asPriya ? '' : '&as=priya')}>
            {asPriya ? 'Return to Sofia' : 'Demo · View as Priya'}
          </Link>
          {!asPriya && status === 'accepted' && (
            <Link className="kd-btn kd-btn-outline" to="/people" onClick={() => update(st => ({
              ...st, attended: [...new Set([...st.attended, shakeout])],
            }))}>Demo · After the shakeout</Link>
          )}
        </div>
      )}
    </section>
  );
}

export function Runners() {
  const { state } = useStore();
  const [params, setParams] = useSearchParams();
  const event = params.get('event') ?? '';
  const asPriya = params.get('as') === 'priya' && event === shakeout && state.meetup !== 'none';
  const [solo, setSolo] = useState(false);
  const roster = runners.filter(r => (!event || r.events.includes(event)) && (!solo || r.solo));
  const sofiaGoing = !!event && state.saved[event] === 'confirmed';
  const shown = sofiaGoing ? [{ id: 'sofia', name: seed.user.name, pace: state.profile.easyPace, solo: true }, ...roster] : roster;

  return (
    <>
      <div className={`screen gutter ${s.screen}`}>
        <header className={s.header}><Wordmark /></header>
        <p className="kd-label muted">London Marathon · Simulated weekend</p>
        <h1 className={`headline ${s.heading}`}>{asPriya ? 'Priya’s weekend' : <>Meet the <em>runners</em></>}</h1>
        {event === shakeout && <Meetup asPriya={asPriya} />}
        <div className={s.filters}>
          <label className="kd-label" htmlFor="roster-event">Weekend plan</label>
          <select id="roster-event" value={event} onChange={e => setParams(e.target.value ? { event: e.target.value } : {})}>
            <option value="">All runners</option>
            {eventsForRace(seed.user.raceId).map(e => <option key={e.id} value={e.id}>{e.title} {e.titleItalic}</option>)}
          </select>
          <div className={s.listHead}>
            <p className="kd-label" aria-live="polite">{shown.length} runners</p>
            <button className="kd-tag" aria-pressed={solo} onClick={() => setSolo(!solo)}>
              {solo && <Check weight="light" aria-hidden="true" />} Arriving solo
            </button>
          </div>
        </div>
        <ul className={s.roster}>
          {shown.map(r => (
            <li key={r.id}>
              <Avatar name={r.name} large />
              <div><p className="title">{r.name}</p><p className="body-s muted kd-num">{r.pace} /km{r.solo && ' · Arriving solo'}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <TabBar />
    </>
  );
}
