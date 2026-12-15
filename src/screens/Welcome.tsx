import { useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/Brand';
import { Photo } from '../components/Photo';
import { useStore } from '../state/store';
import s from './Welcome.module.css';

export function Welcome() {
  const navigate = useNavigate();
  const { state, update } = useStore();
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
            with other solo runners nearby, and saves your spot when you say yes.
          </p>
        </div>
      </div>
      <div className="bar">
        <button className="kd-btn kd-btn-text" onClick={() => {
          update(s => ({...s, onboarded:true, raceId:'london-marathon-2027'}));
          navigate('/runners?event=ev-shakeout-regents');
        }}>Try the Sofia &amp; Priya demo</button>
        <button
          className="kd-btn kd-btn-lane kd-btn-block"
          onClick={() => navigate(state.onboarded ? '/weekend' : '/onboarding/1')}
        >
          {state.onboarded ? 'Back to my weekend' : 'Get started'}
        </button>
      </div>
    </>
  );
}
