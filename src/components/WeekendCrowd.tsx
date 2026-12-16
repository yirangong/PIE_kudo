import { useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { shortDate } from '../agent/time';
import { eventsForRace, seed } from '../data';
import { coffeeInviteKey, weekendAthletes, shakeout, type Runner } from '../data/runners';
import { useStore } from '../state/store';
import { Avatar } from './Brand';
import { RunnerProfile } from './RunnerProfile';
import s from './WeekendCrowd.module.css';

const positions = [[7, 12], [28, 10], [46, 10], [92, 9], [48, 40], [93, 47], [26, 88], [43, 78], [8, 88], [92, 91]];


export function WeekendCrowd() {
  const { state, race } = useStore();
  const runners = weekendAthletes(race);
  const coffee = eventsForRace(race.id).find(e => e.tags.includes('coffee-after'));
  const invited = runners.filter(r => state.coffeeInvites[coffeeInviteKey(coffee?.id, r.id)]);
  const isRun = race.type === 'marathon';
  const featured = (isRun ? ['priya', 'james', 'amara'] : ['mia', 'ade', 'james'])
    .map(id => runners.find(r => r.id === id)!);
  const [selected, setSelected] = useState<Runner | null>(null);
  const attended = state.attended.includes(shakeout);
  const paired = attended || state.meetup === 'accepted';
  const pending = state.meetup === 'pending';

  return (
    <>
      <section className={s.corral} aria-label="London athletes">
        <h2 className="title">In London <em>this weekend</em></h2>
        <div className={s.field} key={race.id}>
          <svg className={s.track} viewBox="0 0 360 230" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="currentColor" transform="rotate(-25 180 115)">
              {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M -50 ${27 + i * 15} H 238 a ${82 - i * 10} ${82 - i * 10} 0 0 1 0 ${164 - i * 20} H -50`} />)}
            </g>
          </svg>
          <div className={s.background} aria-hidden="true">
            {positions.map(([x, y], i) => <span key={i} style={{ left: (isRun ? x : 100-x) + '%', top: y + '%' }}><Avatar name={runners[i + 3].name} /></span>)}
          </div>
          {featured.map((r, i) => (
            <button key={r.id} className={s.runner} data-slot={i} data-mirror={!isRun} onClick={() => setSelected(r)}
              aria-label={'View ' + r.name + '’s profile'} aria-haspopup="dialog">
              <span className={s.portraits}>
                {r.id === 'priya' && paired && <Avatar name={seed.user.name} large />}
                <Avatar name={r.name} large={i === 0} />
              </span>
              <span className={s.name}>{r.id === 'priya' && paired ? 'You + Priya' : r.name.split(' ')[0]}</span>
              <span className={s.detail}>{r.id === 'priya' ? 'Marathon · ' + r.pace + ' /km' : r.id === 'amara' ? 'Marathon + HYROX' :
                r.id === 'mia' ? 'HYROX · Singles' : r.sports[0] + ' · Local'}</span>
            </button>
          ))}
        </div>
        {isRun && (paired || pending) && <Link className={s.relationship} to={attended ? '/people?view=connections' : '/runners?event=' + shakeout}>
          <span><span className="title">{attended ? 'You ran together in London' : pending ? 'Invitation sent to Priya' : 'Meeting Priya at Hanover Gate'}</span>
            <span className="body-s muted">{attended ? 'Priya is racing Berlin too.' : pending ? 'Waiting for her reply.' : 'Friday · 07:25'}</span></span>
          <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
        </Link>}
        {coffee && invited.map(r => {
          const status = state.coffeeInvites[coffeeInviteKey(coffee.id, r.id)];
          return (
            <button key={r.id} className={s.relationship} aria-haspopup="dialog" onClick={() => setSelected(r)}>
              <span>
                <span className="title">Coffee with {r.name.split(' ')[0]}</span>
                <span className="body-s muted">{shortDate(coffee.day)} · {coffee.start} · {status === 'pending' ? 'Invitation sent' : status === 'accepted' ? 'Accepted' : 'Declined'}</span>
              </span>
              <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
            </button>
          );
        })}
        <footer className={s.footer}>
          <span className="body-s muted">{runners.length} athletes · Demo</span>
          <Link to="/people?view=board">See all athletes <ArrowRight aria-hidden="true" weight="light" /></Link>
        </footer>
      </section>
      {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
