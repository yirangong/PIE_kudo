import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { runners, shakeout } from '../data/runners';
import { eventsForRace, seed } from '../data';
import { useStore } from '../state/store';
import { TabBar } from '../components/TabBar';

export function Runners() {
  const {state, update} = useStore();
  const [params, setParams] = useSearchParams();
  const event = params.get('event') ?? '';
  const priya = params.get('as') === 'priya';
  const [solo, setSolo] = useState(false);
  const confirmed = state.saved[shakeout] === 'confirmed';
  const roster = runners.filter(r => (!event || r.events.includes(event)) && (!solo || r.solo));
  const sofiaGoing = !!event && state.saved[event] === 'confirmed';
  const status = state.meetup;
  return <><div className="screen gutter"><section className="section">
    <p className="kd-label">London Marathon · Simulated weekend</p>
    <h1 className="headline">{priya ? 'Priya’s weekend' : 'Meet the runners'}</h1>
    {event === shakeout && <section className="section kd-proposal">
      <p className="kd-label">Regent’s Park · Friday shakeout</p>
      <h2 className="title">{priya ? 'An invitation from Sofia' : 'Meet Priya at the gate'}</h2>
      <p>Priya · Manchester · 6:15/km · Arriving solo</p>
      {status === 'none' && (confirmed ? <button className="kd-btn" onClick={() => update(s => ({...s, meetup:'pending'}))}>Ask Priya to meet before the run</button> : <Link className="kd-btn" to={'/event/'+shakeout}>Save a spot to meet Priya</Link>)}
      {status !== 'none' && <p className="kd-prompt"><b>Sofia</b>Want to meet five minutes before the group starts?</p>}
      {status === 'pending' && (priya ? <div>{(['accepted','declined'] as const).map(answer => <button key={answer} className="kd-btn" onClick={() => update(s => ({...s, meetup:answer}))}>{answer === 'accepted' ? 'Yes, meet at the gate' : 'Decline invitation'}</button>)}</div> : <p>Waiting for Priya’s reply.</p>)}
      {status === 'accepted' && <p className="kd-prompt"><b>Priya · Meetup confirmed</b>Friday, 07:25 at Hanover Gate. Green cap!</p>}
      {status === 'declined' && <p>Priya declined. See you with the group!</p>}
      {status !== 'none' && <Link className="kd-btn kd-btn-text" to={'/runners?event='+shakeout+(priya?'':'&as=priya')}>{priya?'Return to Sofia':'Demo · View as Priya'}</Link>}
      {!priya && status === 'accepted' && <Link className="kd-btn" to="/people" onClick={() => update(s => ({...s, attended:[...new Set([...s.attended,shakeout])]}))}>Demo · After the shakeout</Link>}
    </section>}
    <label className="body">Weekend plan <select value={event} onChange={e => setParams(e.target.value ? {event:e.target.value} : {})}><option value="">All runners</option>{eventsForRace(seed.user.raceId).map(e => <option key={e.id} value={e.id}>{e.title} {e.titleItalic}</option>)}</select></label>
    <p><label><input type="checkbox" checked={solo} onChange={e=>setSolo(e.target.checked)}/> Arriving solo</label></p>
    <p className="kd-label">{roster.length + Number(sofiaGoing)} runners</p>
    <ul className="kd-lanes">{sofiaGoing && <li className="lane-row">Sofia · {state.profile.easyPace}/km</li>}{roster.map(r=><li className="lane-row" key={r.id}><span>{r.name}</span><span className="body-s muted">{r.pace}/km {r.solo?'· Solo':''}</span></li>)}</ul>
  </section></div><TabBar/></>;
}
