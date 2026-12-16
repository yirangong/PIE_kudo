import { AthleteBoard } from '../components/AthleteBoard';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, MapPin, ArrowLeft } from '@phosphor-icons/react';
import { Avatar, Wordmark } from '../components/Brand';
import { runners, shakeout } from '../data/runners';
import { eventById, seed } from '../data';
import { useStore } from '../state/store';
import { TabBar } from '../components/TabBar';
import s from './Runners.module.css';

const priya = seed.people.find(person => person.id === 'priya')!;
const shakeoutEvent = eventById(shakeout)!;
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
            <Link className="kd-btn kd-btn-outline" to="/weekend" onClick={() => update(st => ({
              ...st,
              attended: [...new Set([...st.attended, shakeout])],
              now: st.now && st.now.day + st.now.time > shakeoutEvent.day + shakeoutEvent.end
                ? st.now : { day: shakeoutEvent.day, time: shakeoutEvent.end },
            }))}>Demo · After the shakeout</Link>
          )}
        </div>
      )}
    </section>
  );
}

export function Runners() {
  const { state, race } = useStore();
  const navigate = useNavigate();
  const { state: origin } = useLocation();
  const [params, setParams] = useSearchParams();
  const plan = eventById(params.get('event') ?? '');
  const event = plan?.raceId === race.id ? plan.id : '';
  const asPriya = params.get('as') === 'priya' && event === shakeout && state.meetup !== 'none';
  return (
    <>
      <div className={`screen gutter ${s.screen}`}>
        <header className={s.header}>
          {origin?.fromEvent ? (
            <button className="kd-btn kd-btn-text" onClick={() => navigate(-1)}><ArrowLeft /> Back to event</button>
          ) : (
            <Link className="kd-btn kd-btn-text" replace to={event ? '/event/' + event : '/explore'}>
              <ArrowLeft /> {event ? 'Back to event' : 'Back to events'}
            </Link>
          )}
          <Wordmark />
        </header>
        <p className="kd-label muted">{race.name} · Simulated weekend</p>
        <h1 className={`headline ${s.heading}`}>{asPriya ? 'Priya’s weekend' : <>Meet the <em>athletes</em></>}</h1>
        {event === shakeout && <Meetup asPriya={asPriya} />}
        <AthleteBoard event={event} onEventChange={id => setParams(id ? { event: id } : {}, { replace: true, state: origin })} />
      </div>
      <TabBar />
    </>
  );
}
