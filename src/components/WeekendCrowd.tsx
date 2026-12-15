import { useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { seed } from '../data';
import { runners, shakeout, type Runner } from '../data/runners';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { RunnerProfile } from './RunnerProfile';
import s from './WeekendCrowd.module.css';

const positions = [[6, 13], [31, 20], [48, 9], [91, 9], [47, 40], [93, 47], [21, 75], [41, 91], [7, 89], [90, 91]];
const featured = runners.filter(runner => seed.people.some(person => person.id === runner.id));

export function WeekendCrowd() {
  const { state } = useStore();
  const [selected, setSelected] = useState<Runner | null>(null);
  const attended = state.attended.includes(shakeout);
  const paired = attended || state.meetup === 'accepted';
  const pending = state.meetup === 'pending';

  return (
    <>
      <section className={s.corral} aria-label="Weekend runner crowd">
        <h2 className="title">Running London <em>with you</em></h2>
        <div className={s.field}>
          <svg className={s.track} viewBox="0 0 360 230" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="currentColor" transform="rotate(-25 180 115)">
              {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M -50 ${27 + i * 15} H 238 a ${82 - i * 10} ${82 - i * 10} 0 0 1 0 ${164 - i * 20} H -50`} />)}
            </g>
          </svg>
          <div className={s.background} aria-hidden="true">
            {positions.map(([x, y], i) => <span key={i} style={{ left: x + '%', top: y + '%' }}><Avatar name={runners[i + 3].name} /></span>)}
          </div>
          {featured.map(r => (
            <button key={r.id} className={s.runner} data-runner={r.id} onClick={() => setSelected(r)}
              aria-label={'View ' + r.name + '’s profile'} aria-haspopup="dialog">
              <span className={s.portraits}>
                {r.id === 'priya' && paired && <Avatar name={seed.user.name} large />}
                <Avatar name={r.name} large={r.id === 'priya'} />
              </span>
              <span className={s.name}>{r.id === 'priya' && paired ? 'You + Priya' : r.name}</span>
              <span className={s.detail}>{r.id === 'ade' ? 'Coffee after' : r.pace + ' /km'}</span>
            </button>
          ))}
        </div>
        {(paired || pending) && <Link className={s.relationship} to={attended ? '/people?view=connections' : '/runners?event=' + shakeout}>
          <span><span className="title">{attended ? 'You ran together in London' : pending ? 'Invitation sent to Priya' : 'Meeting Priya at Hanover Gate'}</span>
            <span className="body-s muted">{attended ? 'Priya is racing Berlin too.' : pending ? 'Waiting for her reply.' : 'Friday · 07:25'}</span></span>
          <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
        </Link>}
        <footer className={s.footer}>
          <span className="body-s muted">{runners.length} runners · Simulated weekend</span>
          <Link to="/people?view=board">See all runners <ArrowRight aria-hidden="true" weight="light" /></Link>
        </footer>
      </section>
      {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
