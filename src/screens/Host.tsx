import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, EventTitle } from '../components/Brand';
import { hostById, seed } from '../data';
import { runners } from '../data/runners';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import s from './Host.module.css';


// Feedback quotes for the demo dashboard (made up, like all seed data).
const FEEDBACK = [
  { who: 'Priya, Manchester', text: 'First time running with strangers and nobody made me feel slow.' },
  { who: 'Jonas, Copenhagen', text: 'Maya waited at the turn, like she said she would.' },
];

/** Stretch: Selected weekend's host view. Lane blue only on PUBLISH EVENT. */
export function Host() {
  const { state, race } = useStore();
  const events = seed.events.filter(e => e.raceId === race.id);
  const [selected, setSelected] = useState(events[0].id);
  const [note, setNote] = useState(false);
  const ev = events.find((e) => e.id === selected)!;

  const host = hostById(ev.hostId)!;
  const sofiaIn = state.saved[ev.id] === 'confirmed';
  const named = [
    ...runners.filter(p => p.events.includes(ev.id)).map(p => ({name:p.name, city:p.homeCity})),
    ...(sofiaIn ? [{ name: seed.user.name, city: seed.user.homeCity }] : []),
  ];
  const confirmed = ev.going + (sofiaIn ? 1 : 0);
  const others = Math.max(Math.min(confirmed, ev.capacity) - named.length, 0);

  return (
    <div className={s.page}>
      <header className={s.head}>
        <div className={s.brand}>
          <span className="kd-wordmark small">Kudos</span>
          <span className="kd-label muted">Host — {host.name}</span>
        </div>
        <div className={s.headActions}>
          <Link className="kd-btn kd-btn-text" to="/weekend">
            Athlete app
          </Link>
          <button className="kd-btn kd-btn-lane" onClick={() => setNote(true)}>
            Publish event
          </button>
        </div>
      </header>
      {note && (
        <p className="body-s muted" role="status">
          Publishing isn't in the prototype yet.
        </p>
      )}

      <p className="kd-label">Race weekend — {race.name}</p>
      <h1 className={`display ${s.title}`}>
        Your race <em>weekend</em>
      </h1>

      <section className={s.section}>
        <p className="kd-label">All hosts · Select an event</p>
        <table className={s.table}>
          <thead>
            <tr>
              <th className="kd-label muted">Event</th>
              <th className="kd-label muted">Date</th>
              <th className="kd-label muted">Capacity</th>
              <th className="kd-label muted">Confirmed</th>
              <th className="kd-label muted">Waitlist</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => {
              const c = e.going + (state.saved[e.id] === 'confirmed' ? 1 : 0);
              const waitlist = state.saved[e.id] === 'waitlist' ? 1 : 0;
              return (
                <tr key={e.id} aria-current={selected === e.id}>
                  <td>
                    <button className={s.rowBtn} onClick={() => setSelected(e.id)}>
                      <span className="title">
                        <EventTitle title={e.title} italic={e.titleItalic} />
                      </span>
                    </button>
                  </td>
                  <td className="body kd-num">
                    {shortDate(e.day)} {e.start}
                  </td>
                  <td className={s.num}>{e.capacity}</td>
                  <td className={s.num}>{Math.min(c, e.capacity)}</td>
                  <td>
                    <span className={s.num}>{waitlist}</span>{' '}
                    {e.waitlist && <span className="kd-label muted">Open</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className={s.cols}>
        <section className={s.section}>
          <p className="kd-label">
            RSVPs — <EventTitle title={ev.title} italic="" />
          </p>
          <ol className={s.rsvps}>
            {named.map((p) => (
              <li key={p.name}>
                <Avatar name={p.name} />
                <span className="body">{p.name}</span>
                <span className="body-s muted">{p.city}</span>
                <span className="kd-tag kd-tag-go">Confirmed</span>
              </li>
            ))}
            {state.saved[ev.id] === 'waitlist' && <li>
              <Avatar name={seed.user.name} /><span className="body">{seed.user.name}</span>
              <span className="body-s muted">{seed.user.homeCity}</span><span className="kd-tag">Waitlist</span>
            </li>}
            {others > 0 && (
              <li>
                <span className="body-s muted">and {others} more confirmed</span>
              </li>
            )}
          </ol>
        </section>
        <section className={s.section}>
          <p className="kd-label">Feedback — felt welcome</p>
          <p className={`kd-stat ${s.score}`}>
            {host.welcomeScore.toFixed(1)}
            <span>out of 5</span>
          </p>
          {host.id === 'northside' && FEEDBACK.map((f) => (
            <p key={f.who} className="kd-prompt">
              <b>{f.who}</b>
              {f.text}
            </p>
          ))}
        </section>
      </div>
    </div>
  );
}
