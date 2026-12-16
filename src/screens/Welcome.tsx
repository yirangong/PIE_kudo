import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowUpRight, GlobeHemisphereWest } from '@phosphor-icons/react';
import { Wordmark } from '../components/Brand';
import { useStore } from '../state/store';
import s from './Welcome.module.css';

/** Two finish-line mascots, drawn in the same coordinates as the track. */
function Crew() {
  return (
    <svg className={s.crew} viewBox="0 0 390 340" aria-hidden="true">
      <defs>
        <radialGradient id="sun">
          <stop stopColor="var(--orchid)" offset=".22" />
          <stop stopColor="var(--hot)" offset=".61" />
          <stop stopColor="var(--orange)" offset=".92" />
        </radialGradient>
        <radialGradient id="ice">
          <stop stopColor="var(--white)" offset=".1" />
          <stop stopColor="var(--sky)" offset=".74" />
          <stop stopColor="var(--ice)" offset="1" />
        </radialGradient>
        <g id="grin" fill="var(--espresso)">
          <ellipse cx="-13" cy="-15" rx="5" ry="13" />
          <ellipse cx="14" cy="-15" rx="5" ry="13" />
          <path d="M-36 4 Q-12 65 39 1 M-41 7 l10 -6 M33 -2 l12 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </g>
        <g id="shoe" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
          <path fill="var(--white)" d="M-11 -7 L9 -9 Q18 2 37 3 Q48 5 44 15 L-13 15 Q-16 8 -11 -7Z" />
          <path d="M-13 10 H44 M14 -5 l-5 6 M21 -2 l-5 6" />
        </g>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth=".85" transform="rotate(-19 195 170)">
        {[0,1,2,3,4,5].map(i => <rect key={i} x={-80-i*9} y={104-i*9} width={420+i*18} height={138+i*18} rx={69+i*9} />)}
      </g>
      <g className={s.lead}>
        <path d="M236 173 Q220 230 172 200 M269 159 Q322 162 311 225" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        <use href="#shoe" transform="translate(170 201) rotate(-63)" />
        <use href="#shoe" transform="translate(311 225) rotate(-18)" />
        <circle cx="236" cy="113" r="86" fill="url(#sun)" />
        <use href="#grin" transform="translate(253 110) rotate(-12) scale(1.33)" />
      </g>
      <g className={s.mate}>
        <path d="M95 235 Q73 289 35 253 M122 231 Q172 249 157 301" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        <use href="#shoe" transform="translate(35 253) rotate(-54) scale(.82)" />
        <use href="#shoe" transform="translate(157 301) rotate(-9) scale(.82)" />
        <circle cx="99" cy="195" r="64" fill="url(#ice)" />
        <use href="#grin" transform="translate(110 191) rotate(12)" />
      </g>
      <circle cx="72" cy="65" r="21" fill="url(#sun)" />
      <circle cx="340" cy="277" r="30" fill="url(#ice)" />
      <g transform="translate(243 279) rotate(-15)">
        <circle r="35" fill="var(--butter)" />
        {Array.from({length:12},(_,i) => <path key={i} transform={`rotate(${30*i})`} d="M0 -26V0" stroke="currentColor" strokeWidth="5" />)}
      </g>
    </svg>
  );
}

export function Welcome() {
  const navigate = useNavigate();
  const { state, update } = useStore();
  if (state.onboarded) return <Navigate to="/weekend" replace />;
  return (
    <div className={`screen ${s.welcome}`} data-welcome>
      <header><Wordmark /><span><GlobeHemisphereWest size={20} /> London '27</span></header>
      <Crew />
      <div className={s.copy}>
        <h1>Your race-weekend crew, <em>wherever you land.</em></h1>
        <button className="kd-btn kd-btn-block" onClick={() => navigate('/onboarding/1')}>
          Get started <ArrowUpRight weight="bold" />
        </button>
        <button className="kd-btn kd-btn-text" onClick={() => {
          update(s => ({...s, onboarded:true, raceId:'london-marathon-2027'}));
          navigate('/weekend');
        }}>Try the Sofia &amp; Priya demo</button>
      </div>
    </div>
  );
}
