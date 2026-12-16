import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { seed, TAGS, eventsForRace, raceById } from '../data';
import { fmtPace, paceSec, shortDate } from '../agent/time';
import type { Social } from '../agent/match';
import { useStore } from '../state/store';
import s from './Onboarding.module.css';

const SOCIAL: { id: Social; label: string }[] = [
  { id: 'small-group', label: 'Small group' },
  { id: 'happy-to-chat', label: 'Happy to chat' },
  { id: 'quiet', label: 'Quiet company' },
];

const STEPS = [
  { kicker: 'Your race', next: "Next: where you're staying" },
  { kicker: "Where you're staying", next: 'Next: your pace' },
  { kicker: "Your pace and what you're up for", next: 'Show my weekend' },
];

export function Onboarding() {
  const step = Number(useParams().step);
  const navigate = useNavigate();
  const { state, update, race } = useStore();
  if (!(step >= 1 && step <= 3)) return <Navigate to="/onboarding/1" replace />;
  const meta = STEPS[step - 1];

  const next = () => {
    if (step < 3) navigate(`/onboarding/${step + 1}`);
    else {
      update((st) => ({ ...st, onboarded: true }));
      navigate('/weekend');
    }
  };
  const setProfile = (patch: Partial<typeof state.profile>) =>
    update((st) => ({ ...st, profile: { ...st.profile, ...patch } }));

  return (
    <>
      <div className="screen">
        <header className={`gutter ${s.head}`}>
          <button className="icon-btn" aria-label="Back" onClick={() => navigate(step === 1 ? '/' : `/onboarding/${step - 1}`)}>
            <ArrowLeft weight="light" />
          </button>
          <span className="kd-label kd-num muted">Step {step} of 3</span>
        </header>
        <div className={`gutter ${s.progress}`} aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className={n <= step ? s.segOn : s.seg} />
          ))}
        </div>

        <div className={`gutter ${s.body}`}>
          <p className="kd-label">{meta.kicker}</p>

          {step === 1 && (
            <>
              <h1 className="headline">
                Which race <em>brings you here?</em>
              </h1>
              <ol className="kd-lanes" role="radiogroup" aria-label="Race">
                {seed.races.map((r, n) => (
                  <li key={r.id}>
                    <button
                      className="lane-row"
                      role="radio"
                      aria-checked={state.raceId === r.id}
                      onClick={() => update(st => st.raceId === r.id ? st : ({
                        ...st, raceId: r.id, declined: [], lastAdjust: null, now: null,
                        profile: { ...st.profile, boosts: [], tags: r.type === 'hyrox' ? ['warm-up', 'coffee-after'] : [...seed.user.tags] },
                      }))}
                    >
                      <span className="kd-label kd-num">{String(n + 1).padStart(2, '0')}</span>
                      <span className="t title">{r.name}</span>
                      <span className={state.raceId === r.id ? 'kd-tag is-on' : 'kd-label kd-label-muted kd-num'}>
                        {state.raceId === r.id ? 'Yours' : shortDate(r.raceDay)}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <ul className="kd-facts">
                <li>
                  <span className="kd-label kd-label-muted">Race day</span>
                  <span className="kd-num">{shortDate(race.raceDay)}</span>
                </li>
                <li>
                  <span className="kd-label kd-label-muted">Start</span>
                  <span className="kd-num">{race.startTime}</span>
                </li>
                <li>
                  <span className="kd-label kd-label-muted">City</span>
                  <span>{race.city}</span>
                </li>
              </ul>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="headline">
                Where are you <em>staying?</em>
              </h1>
              <p className="body muted">Kudos only suggests plans you can walk to in 20 minutes.</p>
              <ol className="kd-lanes" role="radiogroup" aria-label="Neighborhood">
                {seed.areas.map((a, n) => {
                  const near = eventsForRace(raceById(state.raceId).id).filter(
                    (e) => (e.walkMinutes[a.id] ?? 99) <= 20,
                  ).length;
                  const on = state.profile.areaId === a.id;
                  return (
                    <li key={a.id}>
                      <button className="lane-row" role="radio" aria-checked={on} onClick={() => setProfile({ areaId: a.id })}>
                        <span className="kd-label kd-num">{String(n + 1).padStart(2, '0')}</span>
                        <span className="t title">{a.name}</span>
                        <span className={on ? 'kd-tag is-on' : 'kd-label kd-label-muted kd-num'}>
                          {on ? 'Staying here' : `${near} plans nearby`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="headline">
                How do you <em>like to run?</em>
              </h1>
              <section>
                <p className="kd-label muted">Easy pace</p>
                <div className={s.stepper}>
                  <button
                    className="kd-btn kd-btn-outline"
                    aria-label="15 seconds faster"
                    onClick={() => setProfile({ easyPace: fmtPace(Math.max(paceSec(state.profile.easyPace) - 15, 180)) })}
                  >
                    −0:15
                  </button>
                  <p className="kd-stat" aria-live="polite">
                    {state.profile.easyPace}
                    <span>/km easy</span>
                  </p>
                  <button
                    className="kd-btn kd-btn-outline"
                    aria-label="15 seconds slower"
                    onClick={() => setProfile({ easyPace: fmtPace(Math.min(paceSec(state.profile.easyPace) + 15, 600)) })}
                  >
                    +0:15
                  </button>
                </div>
              </section>
              <section>
                <p className="kd-label muted">What you're up for</p>
                <div className={s.tags} role="group" aria-label="What you're up for">
                  {TAGS.map((t) => {
                    const on = state.profile.tags.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        className="kd-tag"
                        aria-pressed={on}
                        onClick={() =>
                          setProfile({ tags: on ? state.profile.tags.filter((x) => x !== t.id) : [...state.profile.tags, t.id] })
                        }
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </section>
              <section>
                <p className="kd-label muted">Social energy</p>
                <div className={s.tags} role="radiogroup" aria-label="Social energy">
                  {SOCIAL.map((o) => (
                    <button
                      key={o.id}
                      className="kd-tag"
                      role="radio"
                      aria-checked={state.profile.social === o.id}
                      aria-pressed={state.profile.social === o.id}
                      onClick={() => setProfile({ social: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
      <div className="bar">
        <button className="kd-btn kd-btn-lane kd-btn-block" onClick={next}>
          {meta.next}
        </button>
      </div>
    </>
  );
}
