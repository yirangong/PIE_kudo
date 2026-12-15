import { ArrowRight, X } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { eventById, seed } from '../data';
import { shakeout, type Runner } from '../data/runners';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { Sheet } from './Sheet';
import s from './RunnerProfile.module.css';

export function RunnerProfile({ runner, onClose }: { runner: Runner; onClose: () => void }) {
  const { state } = useStore();
  const person = seed.people.find(p => p.id === runner.id);
  const isPriya = runner.id === 'priya';
  const met = isPriya && state.attended.includes(shakeout);
  const showMeetup = isPriya && !met && state.saved[shakeout] === 'confirmed';
  const plans = runner.events.map(eventById).filter(e => !!e);

  return (
    <Sheet label={runner.name + '’s profile'} onClose={onClose}>
      <header className={s.top}>
        <span className="kd-label muted">London Marathon</span>
        <button className="icon-btn" aria-label="Close profile" onClick={onClose}><X weight="light" /></button>
      </header>
      <div className={s.identity}>
        <Avatar name={runner.name} large />
        <div><h2 className="headline">{runner.name}</h2>
          <p className="body-s muted">{[person?.homeCity, runner.solo && 'Arriving solo'].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      <p className={`body ${s.pace}`}>Easy pace · <strong>{runner.pace} /km</strong>{runner.pace === state.profile.easyPace && ' · Matches yours'}</p>
      {met ? (
        <>
          <p className="quote">You ran together in London. Berlin is on both your calendars.</p>
          <Link className="kd-btn kd-btn-block" to="/people?view=connections" onClick={onClose}>See your connection</Link>
        </>
      ) : (
        <>
          {plans.map(e => (
            <Link key={e.id} className={s.plan} to={'/event/' + e.id} state={{ fromPriya: isPriya && e.id === shakeout }}>
              <span><span className="kd-label muted">{shortDate(e.day)} · {e.start}</span>
                <span className="title">{isPriya && e.id === shakeout ? 'See Friday’s shakeout' : e.title + ' ' + e.titleItalic}</span></span>
              <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
            </Link>
          ))}
          {plans.length === 0 && <p className="body-s muted">No weekend plans listed yet.</p>}
          {showMeetup && <Link className="kd-btn kd-btn-block" to={'/runners?event=' + shakeout}>
            {state.meetup === 'none' ? 'Meet Priya before the run' : 'View meetup details'}
          </Link>}
        </>
      )}
    </Sheet>
  );
}
