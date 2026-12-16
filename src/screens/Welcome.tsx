import { Navigate, useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/Brand';
import { seed } from '../data';
import { shortDate } from '../agent/time';
import { useStore } from '../state/store';
import s from './Welcome.module.css';

export function Welcome() {
  const navigate = useNavigate();
  const { state, update } = useStore();
  if (state.onboarded) return <Navigate to="/weekend" replace />;
  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <Wordmark />
        </header>
        <div className={`gutter ${s.copy}`}>
          <h1 className="display">
            Race solo. <em>Not alone.</em>
          </h1>
          <p className="body">
            Meet local runners and HYROX athletes in London. Find a shakeout, warm-up or coffee that fits around your race.
          </p>
          <section className="section">
            <h2 className="kd-label">London · Race weekends</h2>
            {seed.races.map(r => <div key={r.id} className={s.race}>
              <span className="title">{r.name}</span>
              <span className="kd-label muted">{shortDate(r.raceDay)}</span>
            </div>)}
          </section>
        </div>
      </div>
      <div className="bar">
        <button className="kd-btn kd-btn-text" onClick={() => {
          update(s => ({...s, onboarded:true, raceId:'london-marathon-2027'}));
          navigate('/weekend');
        }}>Try the Sofia &amp; Priya demo</button>
        <button
          className="kd-btn kd-btn-lane kd-btn-block"
          onClick={() => navigate('/onboarding/1')}
        >
          Get started
        </button>
      </div>
    </>
  );
}
