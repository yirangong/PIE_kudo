import { sharedWeekends } from '../data/connections';
import { ArrowRight, X } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { eventsForRace, raceNameFromId } from '../data';
import { coffeeInviteKey, contextFor, shakeout, type Runner } from '../data/runners';
import { bookingBlock } from '../agent/match';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { Sheet } from './Sheet';
import s from './RunnerProfile.module.css';

export function RunnerProfile({ runner, onClose }: { runner: Runner; onClose: () => void }) {
  const { state, race, now, update } = useStore();
  const history = sharedWeekends(state.attended, runner.id);
  const isPriya = runner.id === 'priya';
  const met = isPriya && state.attended.includes(shakeout);
  const showMeetup = isPriya && !met && state.saved[shakeout] === 'confirmed';
  const weekend = eventsForRace(race.id);
  const plans = weekend.filter(e => runner.events.includes(e.id));
  const coffee = weekend.find(e => e.tags.includes('coffee-after'));
  const firstName = runner.name.split(' ')[0];
  const key = coffeeInviteKey(coffee?.id, runner.id);
  const reply = state.coffeeInvites[key];
  const canInvite = coffee && runner.openTo.toLowerCase().includes('coffee') &&
    !bookingBlock(coffee, race, { ...state, now });
  const invite = (status: 'pending' | 'accepted' | 'declined') =>
    update(st => ({ ...st, coffeeInvites: { ...st.coffeeInvites, [key]: status } }));

  return (
    <Sheet className={`sheet-plain ${s.profile}`} label={runner.name + '’s profile'} onClose={onClose}>
      <header className={s.top}>
        <span className="kd-label muted">{contextFor(runner, race)}</span>
        <button className="icon-btn" aria-label="Close profile" onClick={onClose}><X weight="light" /></button>
      </header>
      <div className={s.identity}>
        <Avatar name={runner.name} large />
        <div><h2 className="headline">{runner.name}</h2>
          <p className="body-s muted">{[runner.homeCity === race.city ? 'Based in London' : 'Visiting from ' + runner.homeCity, runner.solo && 'Arriving solo'].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      {history.length > 0 && <section className={s.history}>
        <h3 className="kd-label">Your shared weekends</h3>
        {history.map(w => <p className="body-s" key={w.date+w.event}>
          <strong>{w.city}</strong> · {w.date}<br />{w.event}
        </p>)}
      </section>}
      <div className={s.facts}>
        <p className="body">{runner.sports.join(' + ')} · {runner.history}</p>
        {runner.sports.includes('Running') && <p className="body-s">Easy pace · {runner.pace} /km{runner.pace === state.profile.easyPace && ' · Matches yours'}</p>}
        {runner.upcomingRaces.length > 0 && <p className="body-s">Racing · {runner.upcomingRaces.map(raceNameFromId).join(' · ')}</p>}
        <p className="body-s">Open to · {runner.openTo}</p>
        {runner.bio && <p className="quote">“{runner.bio}”</p>}
      </div>
      {coffee && (canInvite || reply) && <section className={s.invite} aria-label="Coffee invitation">
        <Link className="title" to={'/event/' + coffee.id}>{coffee.meetingPoint} · {shortDate(coffee.day)} · {coffee.start}</Link>
        {!reply ? (
          <button className="kd-btn kd-btn-lane kd-btn-block" onClick={() => invite('pending')}>Invite {firstName} to coffee</button>
        ) : (
          <p role="status" className="body">{reply === 'pending' ? 'Invitation sent to ' + firstName + '.' :
            reply === 'accepted' ? firstName + ' accepted. Meet at ' + coffee.meetingPoint + '.' : firstName + ' declined the invitation.'}</p>
        )}
        {reply === 'pending' && <div>
          <p className="kd-label muted">Demo · Reply as {firstName}</p>
          <button className="kd-btn kd-btn-outline" onClick={() => invite('accepted')}>Accept</button>
          <button className="kd-btn kd-btn-text" onClick={() => invite('declined')}>Decline</button>
        </div>}
        <p className="body-s muted">Simulated invitation · {state.saved[coffee.id] === 'confirmed' ? 'Your spot is saved.' : 'Save your spot separately.'}</p>
      </section>}
      {met ? (
        <>
          <p className="quote">You ran together in London. Berlin is on both your calendars.</p>
          <Link className="kd-btn kd-btn-block" to="/people?view=connections" onClick={onClose}>See your connection</Link>
        </>
      ) : (
        <>
          {plans.filter(e => !((canInvite || reply) && e.id === coffee?.id)).map(e => (
            <Link key={e.id} className={s.plan} to={'/event/' + e.id} state={{ fromPriya: isPriya && e.id === shakeout }}>
              <span><span className="kd-label muted">{shortDate(e.day)} · {e.start}</span>
                <span className="title">{isPriya && e.id === shakeout ? 'See Friday’s shakeout' : e.title + ' ' + e.titleItalic}</span></span>
              <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
            </Link>
          ))}
          {plans.length === 0 && !canInvite && !reply && <p className="body-s muted">No weekend plans listed yet.</p>}
          {showMeetup && <Link className="kd-btn kd-btn-block" to={'/runners?event=' + shakeout}>
            {state.meetup === 'none' ? 'Meet Priya before the run' : 'View meetup details'}
          </Link>}
        </>
      )}
    </Sheet>
  );
}
