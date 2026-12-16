import { MeetingPoint } from '../components/MeetingPoint';
import { Attendees, WeekendBib } from '../components/WeekendKit';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Avatar, EventTitle } from '../components/Brand';
import { shakeout } from '../data/runners';
import { kickerFor } from '../components/Kicker';
import { cancelLine } from '../components/ProposalSheet';
import { bookingBlock, check } from '../agent/match';
import { eventById, hostById, sponsorById } from '../data';
import type { EventItem } from '../data/types';
import { reserve, withdraw, useStore } from '../state/store';
import s from './EventDetail.module.css';

function icsFor(e: EventItem, hostName: string): string {
  const stamp = (day: string, t: string) => `${day.replace(/-/g, '')}T${t.replace(':', '')}00`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kudos//Prototype//EN',
    'BEGIN:VEVENT',
    `UID:${e.id}@kudos.prototype`,
    `DTSTART:${stamp(e.day, e.start)}`,
    `DTEND:${stamp(e.day, e.end)}`,
    `SUMMARY:${e.title} ${e.titleItalic}`.trim(),
    `LOCATION:${e.meetingPoint}`,
    `DESCRIPTION:With ${hostName}. Saved with Kudos.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function EventDetail() {
  const { id } = useParams();
  const { state: routeState } = useLocation();
  const navigate = useNavigate();
  const { state, update, race, now } = useStore();
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const e = eventById(id);
  if (!e || e.raceId !== race.id) return <Navigate to="/explore" replace />;

  const blocked = bookingBlock(e, race, { ...state, now });
  const started = state.attended.includes(e.id) || e.day + e.start <= now.day + now.time;
  const host = hostById(e.hostId);
  const sponsor = sponsorById(e.sponsorId);
  const offer = sponsor?.offer.match(/(\d+%) off with code (\S+)/);
  const status = state.saved[e.id];
  const full = e.going >= e.capacity;
  const going = e.going + (status === 'confirmed' ? 1 : 0);
  const verdict = check(state.profile, e, race, []);

  const cancel = () => {
    update(st => withdraw(st, e));
    setConfirming(false);
    setJustSaved(false);
    setNotice(status === 'confirmed' ? 'RSVP cancelled.' : 'You left the waitlist.');
  };

  const save = () => {
    setNotice('');
    setSaving(true);
    window.setTimeout(() => {
      update(st => reserve(st, e));
      setSaving(false);
      setJustSaved(true);
    }, 600);
  };

  const addToCalendar = () => {
    const blob = new Blob([icsFor(e, host ? `${host.lead}, ${host.name}` : 'your host')], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kudos-${e.id}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const stats: { n: string; unit: string }[] = [];
  if (e.distanceKm > 0) stats.push({ n: String(e.distanceKm), unit: 'km' });
  if (e.paceMin && e.paceMax) stats.push({ n: `${e.paceMin}–${e.paceMax}`, unit: '/km pace' });
  else stats.push({ n: e.price ? `£${e.price}` : '0', unit: e.price ? 'per seat' : 'cost' });
  stats.push({ n: String(going), unit: full ? 'going — full' : 'going' });

  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <button className="icon-btn" aria-label="Back" onClick={() => navigate(-1)}>
            <ArrowLeft weight="light" />
          </button>
          <span className="kd-label muted">{race.name}</span>
        </header>
        <article className={`gutter ${s.body}`}>
          <p className="kd-label kd-event-kicker kd-num">{kickerFor(e, race)}</p>
          <h1 className="kd-event-title">
            <EventTitle title={e.title} italic={e.titleItalic} />
          </h1>
          <hr className="kd-hair" />
          <div className="kd-stats">
            {stats.map((x) => (
              <div key={x.unit} className="kd-stat">
                {x.n}
                <span>{x.unit}</span>
              </div>
            ))}
          </div>
          <div className={s.where}><MeetingPoint event={e} /></div>
          <p className="body-s muted">
            {e.distanceKm > 0 && e.noDrop ? 'No-drop. ' : ''}{e.goingSolo + Number(status === 'confirmed')} arriving solo.
          </p>
          <Link className="kd-btn kd-btn-outline" state={{ fromEvent: true }} to={'/runners?event='+e.id}><Attendees id={e.id} />Meet the athletes</Link>
          {e.prompts.slice(0, 3).map((p) => (
            <p key={p.q} className="kd-prompt">
              <b>{p.q}</b>
              {p.a}
            </p>
          ))}
          {host && (
            <div className="kd-host">
              <Avatar name={host.lead} />
              {host.lead}, {host.name}
            </div>
          )}
          {sponsor && (
            <p className={`body-s ${s.sponsor}`}>
              <span className="kd-label muted">Sponsor</span>
              Samples from {sponsor.name} after the run.
              {offer && ` ${offer[1]} off with code ${offer[2]}, if you want it.`}
            </p>
          )}
          {!status && !blocked && !verdict.ok && (
            <p className={`body-s ${s.warn}`}>
              <span className="kd-label muted">Kudos wouldn't suggest this one</span>
              {verdict.reason}
            </p>
          )}
          <div className={s.space} />
        </article>
      </div>
      <div className="bar">
        {confirming ? (
          <div className={s.doneWrap}>
            <p className="title">{status === 'confirmed' ? 'Cancel your RSVP?' : 'Leave the waitlist?'}</p>
            <p className="body-s">This removes the plan from Weekend.{state.meetup !== 'none' && e.id === shakeout && ' Your meetup with Priya will also be removed.'}</p>
            <button className="kd-btn kd-btn-block" onClick={cancel}>{status === 'confirmed' ? 'Yes, cancel RSVP' : 'Yes, leave waitlist'}</button>
            <button className="kd-btn kd-btn-text" onClick={() => setConfirming(false)}>Keep my place</button>
          </div>
        ) : status ? (
          <div className={s.doneWrap}>
            {!started && status === 'confirmed' && routeState?.fromPriya && (
              <Link className="kd-btn kd-btn-block" state={{ fromEvent: true }} to={'/runners?event=' + e.id}>Meet Priya before the run</Link>
            )}
            {justSaved && <div className="finish-line" />}
            {justSaved && status === 'confirmed' && <WeekendBib />}
            <div className={`bar-row ${justSaved ? 'after-finish' : ''}`}>
              <span className={`kd-tag ${status === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`} role="status">
                {state.attended.includes(e.id) ? 'Attended' : status === 'confirmed' ? 'Confirmed' : 'Waitlist'}
              </span>
              {!started && status === 'confirmed' && (
                <button className="kd-btn kd-btn-text" onClick={addToCalendar}>
                  Add to calendar
                </button>
              )}
            </div>
            {!started && blocked && <p className="body-s" role="status">{blocked}</p>}
            {!started && <button className="kd-btn kd-btn-outline kd-btn-block" onClick={() => setConfirming(true)}>
              {status === 'confirmed' ? 'Cancel RSVP' : 'Leave waitlist'}
            </button>}
          </div>
        ) : blocked ? (
          <div className="bar-row"><span role="status" className="body-s">{blocked}</span><Link to="/explore" className="kd-btn kd-btn-text">Explore</Link></div>
        ) : (
          <>
            {notice && <p role="status" className="body">{notice}</p>}
            <button className="kd-btn kd-btn-lane kd-btn-block" onClick={save} disabled={saving} aria-busy={saving}>
              {saving ? 'Saving…' : full ? 'Join the waitlist' : 'Save my spot'}
            </button>
            <p className={`body-s muted ${s.fine}`}>{cancelLine(e.price, full)}</p>
          </>
        )}
      </div>
    </>
  );
}
