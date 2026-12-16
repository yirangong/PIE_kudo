import { useState } from 'react';
import { useStore } from '../state/store';
import { shortDate } from '../agent/time';
import { Sheet } from './Sheet';
import s from './RaceTimes.module.css';

export function RaceTimes({ onClose }: { onClose: () => void }) {
  const { race, update } = useStore();
  const fixed = race.commitments.find(c => !c.flexible && c.day === race.raceDay)!;
  const [start, setStart] = useState(fixed.start);
  const [end, setEnd] = useState(fixed.end);
  const valid = start && end && start < end;
  return (
    <Sheet label="Race times" onClose={onClose} className={`sheet-plain ${s.sheet}`}>
      <form className={s.form} onSubmit={ev => {
        ev.preventDefault();
        if (!valid) return;
        update(st => ({
          ...st, raceTimes: { ...st.raceTimes, [race.id]: { start, end } }, lastAdjust: null,
        }));
        onClose();
      }}>
        <p className="kd-label">{shortDate(race.raceDay)} · London time</p>
        <h2 className="headline">{race.name}</h2>
        <p className="body">Kudos keeps this time clear. Your existing RSVPs stay in place.</p>
        <label className="body">{race.type === 'hyrox' ? 'Wave start' : 'Race start'}
          <input type="time" required value={start} onChange={ev => setStart(ev.target.value)} />
        </label>
        <label className="body">Expected finish
          <input type="time" required value={end} onChange={ev => setEnd(ev.target.value)} />
        </label>
        {!valid && <p role="alert" className="body-s">Choose a finish after your start on the same day.</p>}
        <button disabled={!valid} className="kd-btn kd-btn-lane">Save times</button>
        <button type="button" className="kd-btn kd-btn-text" onClick={onClose}>Cancel</button>
      </form>
    </Sheet>
  );
}
