import { useRef, useState } from 'react';
import { DownloadSimple, X } from '@phosphor-icons/react';
import { eventsForRace, seed } from '../data';
import { weekendAthletes } from '../data/runners';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { Sheet } from './Sheet';
import s from './WeekendKit.module.css';

// Each row is a five-bit mask, like a race clock.
const digits = [
  [14,17,17,17,17,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
  [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14], [14,17,17,15,1,1,14],
];

export function ClockDigits({ value }: { value: number }) {
  const text = String(value).padStart(2, '0');
  return <svg role="img" aria-label={text} className={s.clock} viewBox={`0 0 ${text.length * 6 - 1} 7`}>
    {[...text].map((digit, i) => digits[Number(digit)].map((row, y) =>
      [0,1,2,3,4].map(x => row & (16 >> x) ?
        <circle key={`${i}-${y}-${x}`} cx={i*6+x+.5} cy={y+.5} r=".43" fill="currentColor" /> : null)))}
  </svg>;
}

export function Attendees({ id }: { id: string }) {
  const { state, race } = useStore();
  const group = weekendAthletes(race).filter(r => r.events.includes(id)).slice(0,3);
  return <span className="avatar-stack" aria-hidden="true">
    {group.map(r => <Avatar key={r.id} name={r.name} />)}
    {state.saved[id] === 'confirmed' && <span className={s.joined}><Avatar name={seed.user.name} /></span>}
  </span>;
}

export function WeekendBib() {
  const { state, race } = useStore();
  const [open, setOpen] = useState(false);
  const graphic = useRef<SVGSVGElement>(null);
  const plans = eventsForRace(race.id).filter(e => state.saved[e.id] === 'confirmed' || state.attended.includes(e.id));
  const met = seed.people.filter(p => p.eventIds.some(id => plans.some(e => e.id === id && state.attended.includes(id))));
  const marathon = race.type === 'marathon';
  const names = met.map(p => p.name.split(' ')[0]);
  const height = 255 + plans.length * 26 + (met.length ? 36 : 0);
  const download = () => {
    if (!graphic.current) return;
    const copy = graphic.current.cloneNode(true) as SVGSVGElement;
    const palette = getComputedStyle(graphic.current);
    for (const key of ['sky','orchid','espresso','butter','orange']) {
      copy.style.setProperty('--' + key, palette.getPropertyValue('--' + key));
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
    link.download = 'Kudos-' + race.id + '.svg';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  return <>
    <button className={s.trigger} onClick={() => setOpen(true)} aria-haspopup="dialog">My bib</button>
    {open && <Sheet label="My weekend bib" onClose={() => setOpen(false)}>
      <div className="bar-row"><h2 className="title">My weekend bib</h2>
        <button className="icon-btn" aria-label="Close bib" onClick={() => setOpen(false)}><X /></button>
      </div>
      <svg ref={graphic} className={s.bib} viewBox={`0 0 360 ${height}`} fontFamily="Helvetica Neue, Arial, sans-serif" fill="var(--espresso)">
        <rect width="360" height={height} rx="22" fill={marathon ? 'var(--sky)' : 'var(--orchid)'} />
        <circle cx="290" cy="105" r="51" fill={marathon ? 'var(--orange)' : 'var(--butter)'} />
        <g transform="translate(290 105) rotate(-12)">
          <ellipse cx="-10" cy="-9" rx="3.5" ry="10" />
          <ellipse cx="10" cy="-9" rx="3.5" ry="10" />
          <path d="M-24 6 Q0 42 24 6" stroke="var(--espresso)" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        <text x="20" y="33" fontSize="21" fontWeight="bold" fontStyle="italic">Kudos</text>
        <text x="340" y="32" textAnchor="end" fontSize="14">{shortDate(race.raceDay)} · {race.raceDay.slice(0,4)}</text>
        <text x="16" y="132" fontWeight="bold" fontSize="91" letterSpacing="-6">{seed.user.name}</text>
        <text x="20" y="180" fontSize="22" fontWeight="bold">{race.name}{marathon ? ' · 42.195 km' : ''}</text>
        <path stroke="var(--espresso)" strokeDasharray="3 4" d="M0 199H360" />
        {plans.map((e,i) => <text key={e.id} x="20" y={225+i*26} fontSize="13">{state.attended.includes(e.id) ? 'Attended' : 'Saved'} · {e.start} · {e.title} {e.titleItalic}</text>)}
        {met.length > 0 && <text x="20" y={height-39} fontSize="13" fontWeight="bold">Met {names.join(', ')}</text>}
        <text x="20" y={height-12} fontSize="10" letterSpacing="2">WEEKEND KEEPSAKE · DEMO</text>
      </svg>
      <button className="kd-btn kd-btn-lane kd-btn-block" onClick={download}><DownloadSimple /> Download bib</button>
    </Sheet>}
  </>;
}
