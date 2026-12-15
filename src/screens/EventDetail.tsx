import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Avatar, EventTitle } from '../components/Brand';
import { Photo } from '../components/Photo';
import { kickerFor } from '../components/Kicker';
import { cancelLine } from '../components/ProposalSheet';
import { check } from '../agent/match';
import { eventById, hostById, raceById, sponsorById } from '../data';
import type { EventItem } from '../data/types';
import { useStore } from '../state/store';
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
  const { state, update } = useStore();
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const e = eventById(id);
  if (!e) return <Navigate to="/explore" replace />;

  const race = raceById(e.raceId);
  const host = hostById(e.hostId);
  const sponsor = sponsorById(e.sponsorId);
  const offer = sponsor?.offer.match(/(\d+%) off with code (\S+)/);
  const status = state.saved[e.id];
  const full = e.going >= e.capacity;
  const going = e.going + (status === 'confirmed' ? 1 : 0);
  const verdict = check(state.profile, e, race, []);

  const save = () => {
    setSaving(true);
    window.setTimeout(() => {
      update((st) => ({ ...st, saved: { ...st.saved, [e.id]: full ? 'waitlist' : 'confirmed' }, reminderDismissed: false }));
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
        <Photo file={e.photo} alt={`${e.title} ${e.titleItalic}`} />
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
          <p className={`body-s muted ${s.where}`}>
            Meet at {e.meetingPoint}, {e.walkMinutes[state.profile.areaId] ?? '—'} minutes from your hotel.
            {e.noDrop ? ' No-drop.' : ''} {e.goingSolo + Number(status === 'confirmed')} racing solo.
          </p>
          {e.raceId === 'london-marathon-2027' && <Link className="kd-btn" to={'/runners?event='+e.id}>Meet the runners</Link>}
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
          {!status && !verdict.ok && (
            <p className={`body-s ${s.warn}`}>
              <span className="kd-label muted">Kudos wouldn't suggest this one</span>
              {verdict.reason}
            </p>
          )}
          <div className={s.space} />
        </article>
      </div>
      <div className="bar">
        {status ? (
          <div className={s.doneWrap}>
            {status === 'confirmed' && routeState?.fromPriya && (
              <Link className="kd-btn kd-btn-block" to={'/runners?event=' + e.id}>Meet Priya before the run</Link>
            )}
            {justSaved ? <div className="finish-line" /> : null}
            <div className={`bar-row ${justSaved ? 'after-finish' : ''}`}>
              <span className={`kd-tag ${status === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`} role="status">
                {status === 'confirmed' ? 'Confirmed' : 'Waitlist'}
              </span>
              {status === 'confirmed' && (
                <button className="kd-btn kd-btn-text" onClick={addToCalendar}>
                  Add to calendar
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <button className="kd-btn kd-btn-lane kd-btn-block" onClick={save} disabled={saving} aria-busy={saving}>
              {saving ? 'Saving…' : full ? 'Join the waitlist' : 'Save my spot'}
            </button>
            <p className={`body-s muted ${s.fine}`}>{cancelLine(e.price, e.day)}</p>
          </>
        )}
      </div>
    </>
  );
}
