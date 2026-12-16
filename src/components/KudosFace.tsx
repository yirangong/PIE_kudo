import s from './KudosFace.module.css';

export function KudosFace({ mood = 'happy' }: { mood?: 'happy' | 'thinking' | 'found' | 'party' }) {
  return (
    <span className={s.face} data-mood={mood} aria-hidden="true">
      <svg viewBox="0 0 100 100" fill="currentColor">
        <g className={s.eyes}>
          {mood === 'party' ? <path d="M28 43 Q35 26 42 43 M58 43 Q65 26 72 43" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /> :
            <><ellipse cx="36" cy="39" rx="4.5" ry="11" /><ellipse cx="64" cy="39" rx="4.5" ry="11" /></>}
        </g>
        {mood === 'found' ? <ellipse cx="51" cy="65" rx="8" ry="10" /> :
          <path d={mood === 'thinking' ? 'M41 66 Q52 69 64 63' : 'M22 55 Q49 97 78 55 M18 58 l8 -6 M74 52 l8 6'}
            stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" fill="none" />}
      </svg>
    </span>
  );
}
