import { useState } from 'react';
import { CaretRight, Check } from '@phosphor-icons/react';
import { eventsForRace, seed } from '../data';
import { contextFor, weekendAthletes, type Runner } from '../data/runners';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { RunnerProfile } from './RunnerProfile';
import s from './AthleteBoard.module.css';

export function AthleteBoard({ event, onEventChange }: { event: string; onEventChange: (id: string) => void }) {
  const { state, race } = useStore();
  const [selected, setSelected] = useState<Runner | null>(null);
  const [solo, setSolo] = useState(false);
  const [group, setGroup] = useState('All athletes');
  const [sport, setSport] = useState('All sports');
  const roster = weekendAthletes(race).filter(r =>
    (!event || r.events.includes(event)) && (!solo || r.solo) &&
    (group !== 'London locals' || r.homeCity === race.city) &&
    (group !== 'Racing with you' || r.upcomingRaces.includes(race.id)) &&
    (sport === 'All sports' || r.sports.includes(sport))
  );
  const sofiaGoing = !!event && state.saved[event] === 'confirmed' && group !== 'London locals' &&
    (sport === 'All sports' || sport === (race.type === 'hyrox' ? 'HYROX' : 'Running'));
  const count = roster.length + Number(sofiaGoing);

  return (
    <>
      <div className={s.filters}>
        <label className="kd-label" htmlFor="roster-event">Weekend plan</label>
        <select id="roster-event" value={event} onChange={e => onEventChange(e.target.value)}>
          <option value="">All plans</option>
          {eventsForRace(race.id).map(e => <option key={e.id} value={e.id}>{e.title} {e.titleItalic}</option>)}
        </select>
        <div className={s.tags} role="group" aria-label="London community">
          {['All athletes', 'Racing with you', 'London locals'].map(label =>
            <button key={label} className="kd-tag" aria-pressed={group === label} onClick={() => setGroup(label)}>{label}</button>)}
        </div>
        <div className={s.tags} role="group" aria-label="Sport">
          {['All sports', 'Running', 'HYROX'].map(label =>
            <button key={label} className="kd-tag" aria-pressed={sport === label} onClick={() => setSport(label)}>{label}</button>)}
        </div>
        <div className={s.listHead}>
          <p className="kd-label" aria-live="polite">{count} {count === 1 ? 'athlete' : 'athletes'}</p>
          <button className="kd-tag" aria-pressed={solo} onClick={() => setSolo(!solo)}>
            {solo && <Check weight="light" aria-hidden="true" />} Arriving solo
          </button>
        </div>
      </div>
      <ul className={s.roster}>
        {sofiaGoing && (
          <li><div className={s.rowButton}>
            <Avatar name={seed.user.name} large />
            <div><p className="title">{seed.user.name}</p><p className="body-s muted">{race.type === 'hyrox' ? 'HYROX' : state.profile.easyPace + ' /km'} · Arriving solo</p></div>
          </div></li>
        )}
        {roster.map(runner => (
          <li key={runner.id}>
            <button className={s.rowButton} aria-label={'View ' + runner.name + '’s profile'} aria-haspopup="dialog" onClick={() => setSelected(runner)}>
              <Avatar name={runner.name} large />
              <span>
                <span className="title">{runner.name}</span>
                <span className="body-s muted kd-num">{runner.sports.join(' + ')}{runner.sports.includes('Running') && ' · ' + runner.pace + ' /km'}{runner.solo && ' · Solo'}</span>
                <span className="body-s muted">{contextFor(runner, race)}</span>
              </span>
              <CaretRight className="ui-icon" weight="light" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {!count && <p className="body-s muted">No athletes match. Try another plan or change a filter.</p>}
      {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
