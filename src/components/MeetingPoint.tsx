import { useState } from 'react';
import { MapPin, X } from '@phosphor-icons/react';
import { seed } from '../data';
import type { EventItem } from '../data/types';
import { useStore } from '../state/store';
import { Sheet } from './Sheet';
import s from './MeetingPoint.module.css';

// Illustrative transit time for the Friday demo, not a live directions service.
const pickupMinutes: Record<string, number> = { 'ev-shakeout-regents': 35 };

export function MeetingPoint({ event }: { event: EventItem }) {
  const [showMap, setShowMap] = useState(false);
  const { state, race } = useStore();
  const area = seed.areas.find(a => a.id === state.profile.areaId);
  const walk = event.walkMinutes[state.profile.areaId];
  const pickup = race.commitments.find(c => c.day === event.day && /bib pickup/i.test(c.label));
  const transit = pickup && pickupMinutes[event.id];
  const tip = [
    walk != null && `${walk} min walk from your hotel`,
    transit && `~${transit} min by Tube to bib pickup (demo)`,
  ].filter(Boolean).join(' · ');

  return (
    <div className={s.place}>
      <div className={s.row}>
        <span className="kd-label kd-label-muted"><MapPin className="ui-icon" weight="light" aria-hidden="true" />Where</span>
        <div>
          <div>{event.meetingPoint}</div>
          <button className={s.link} onClick={() => setShowMap(true)} aria-haspopup="dialog">Google Maps · Demo</button>
        </div>
      </div>
      {tip && <div className={s.tip}><span aria-hidden="true">💡</span><span>{tip}</span></div>}
      {showMap && (
        <Sheet label="Google Maps demo" onClose={() => setShowMap(false)}>
          <div className="bar-row">
            <span className="kd-label">Google Maps · Demo</span>
            <button className="icon-btn" aria-label="Close map" onClick={() => setShowMap(false)}><X /></button>
          </div>
          <h2 className="title">{event.meetingPoint}</h2>
          <svg viewBox="0 0 320 160" className={s.map} aria-hidden="true">
            <rect width="320" height="160" fill="var(--mist)" />
            <path fill="var(--sky)" d="M-5 30Q70 5 166 95T330 130V165Q245 180 155 115T-5 50Z" />
            <g fill="none" stroke="var(--white)" strokeWidth="6" transform="rotate(-12 160 80)">
              {[15, 60, 105, 150].map(y => <path key={y} d={`M-20 ${y}h380`} />)}
              {[10, 55, 130, 195, 265, 310].map(x => <path key={x} d={`M${x} -60v280`} />)}
              <path d="M55 105H130V60H265" stroke="var(--espresso)" strokeDasharray="2 7" strokeLinecap="round" strokeWidth="4"/>
              <circle cx="55" cy="105" r="8" fill="var(--espresso)" strokeWidth="3"/>
              <circle cx="265" cy="60" r="10" fill="var(--orange)" strokeWidth="3"/>
            </g>
          </svg>
          <div className="body-s">From your hotel{area && ' in ' + area.name} · {walk} min on foot</div>
          {transit && pickup && <div className="body-s">Then about {transit} min by Tube to bib pickup. Opens at {pickup.start}.</div>}
          <div className={s.disclaimer}>Illustrative route and times only. Use a live map for directions.</div>
        </Sheet>
      )}
    </div>
  );
}
