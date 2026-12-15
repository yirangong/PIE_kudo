import { useState } from 'react';
import { CaretRight, Check } from '@phosphor-icons/react';
import { eventsForRace, seed } from '../data';
import { runners, type Runner } from '../data/runners';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { RunnerProfile } from './RunnerProfile';
import s from './AthleteBoard.module.css';

export function AthleteBoard({ event, onEventChange }: { event: string; onEventChange: (id: string) => void }) {
  const { state } = useStore();
  const [selected, setSelected] = useState<Runner | null>(null);
  const [solo, setSolo] = useState(false);
  const roster = runners.filter(r => (!event || r.events.includes(event)) && (!solo || r.solo));
  const sofiaGoing = !!event && state.saved[event] === 'confirmed';
  const count = roster.length + Number(sofiaGoing);

  return (
    <>
      <div className={s.filters}>
        <label className="kd-label" htmlFor="roster-event">Weekend plan</label>
        <select id="roster-event" value={event} onChange={e => onEventChange(e.target.value)}>
          <option value="">All runners</option>
          {eventsForRace(seed.user.raceId).map(e => <option key={e.id} value={e.id}>{e.title} {e.titleItalic}</option>)}
        </select>
        <div className={s.listHead}>
          <p className="kd-label" aria-live="polite">{count} {count === 1 ? 'runner' : 'runners'}</p>
          <button className="kd-tag" aria-pressed={solo} onClick={() => setSolo(!solo)}>
            {solo && <Check weight="light" aria-hidden="true" />} Arriving solo
          </button>
        </div>
      </div>
      <ul className={s.roster}>
        {sofiaGoing && (
          <li><div className={s.rowButton}>
            <Avatar name={seed.user.name} large />
            <div><p className="title">{seed.user.name}</p><p className="body-s muted">{state.profile.easyPace} /km · Arriving solo</p></div>
          </div></li>
        )}
        {roster.map(runner => (
          <li key={runner.id}>
            <button className={s.rowButton} aria-label={'View ' + runner.name + '’s profile'} aria-haspopup="dialog" onClick={() => setSelected(runner)}>
              <Avatar name={runner.name} large />
              <span>
                <span className="title">{runner.name}</span>
                <span className="body-s muted kd-num">{runner.pace} /km{runner.solo && ' · Arriving solo'}</span>
              </span>
              <CaretRight className="ui-icon" weight="light" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
