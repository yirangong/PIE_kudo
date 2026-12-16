import { Navigate, useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/Brand';
import { Photo } from '../components/Photo';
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
        <Photo file="welcome.jpg" alt="Runners at a race-weekend shakeout" />
        <div className={`gutter ${s.copy}`}>
          <h1 className="display">
            Race solo. <em>Not alone.</em>
          </h1>
          <p className="body">
            Tell Kudos when you race, your pace and what you're up for. It finds a shakeout or a coffee
            with other solo athletes nearby, and saves your spot when you say yes.
          </p>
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
