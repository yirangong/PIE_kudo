import { useNavigate } from 'react-router-dom';
import { X } from '@phosphor-icons/react';
import { Sheet } from './Sheet';
import { useStore, type ThemePref } from '../state/store';
import { eventById } from '../data';
import { addDays } from '../agent/time';

/** Hidden presenter controls: long-press the wordmark, Shift+D, or the link under the frame. */
export function DemoMenu() {
  const { state, update, reset, race, setDemoOpen } = useStore();
  const navigate = useNavigate();
  const close = () => setDemoOpen(false);

  const upcoming = Object.keys(state.saved)
    .map((id) => eventById(id))
    .filter((e) => e && !state.attended.includes(e.id) && e.raceId === race.id && state.saved[e.id] === 'confirmed')
    .sort((a, b) => (a!.day + a!.start).localeCompare(b!.day + b!.start));
  const first = upcoming[0];
  const shakeout = first?.format === 'shakeout';

  const skip = () => {
    const day = first ? addDays(first.day, -1) : addDays(race.raceDay, -1);
    update(s => s.now && s.now.day + s.now.time >= day + '19:00'
      ? s : { ...s, now: { day, time: '19:00' }, reminderDismissed: false });
    close();
    navigate('/weekend');
  };
  const attend = () => {
    if (!first) return;
    update(s => ({
      ...s, attended: [...s.attended, first.id],
      now: s.now && s.now.day + s.now.time > first.day + first.end ? s.now : { day: first.day, time: first.end },
    }));
    close();
    navigate('/people');
  };
  const setTheme = (theme: ThemePref) => update((s) => ({ ...s, theme }));
  const doReset = () => {
    reset();
    close();
    navigate('/');
  };

  return (
    <Sheet label="Demo controls" onClose={close}>
      <div className="bar-row">
        <p className="kd-label">Demo controls</p>
        <button className="icon-btn" onClick={close} aria-label="Close demo controls">
          <X weight="light" />
        </button>
      </div>
      <ul className="menu-list">
        {state.meetup !== 'none' && <li><button className="menu-item" onClick={() => {close(); navigate('/runners?event=ev-shakeout-regents&as=priya');}}>View as Priya</button></li>}
        <li>
          <button className="menu-item" onClick={skip}>
            <span className="body">Skip to the day before {first ? 'your first plan' : 'the race'}</span>
            <span className="kd-label">Demo: skip to tomorrow</span>
          </button>
        </li>
        <li>
          <button className="menu-item" disabled={!first} onClick={attend}>
            <span className="body">Mark the {shakeout ? 'shakeout' : 'first plan'} attended</span>
            <span className="kd-label">{first ? 'Attended' : 'Save a spot first'}</span>
          </button>
        </li>
        <li>
          <div className="menu-item" role="group" aria-label="Theme">
            <span className="body">Theme</span>
            <span className="seg">
              {(['system', 'light', 'dark'] as ThemePref[]).map((t) => (
                <button key={t} className="kd-tag" aria-pressed={state.theme === t} onClick={() => setTheme(t)}>
                  {t === 'dark' ? 'Night' : t}
                </button>
              ))}
            </span>
          </div>
        </li>
        <li>
          <button
            className="menu-item"
            onClick={() => {
              close();
              navigate('/host');
            }}
          >
            <span className="body">Open the host dashboard</span>
            <span className="kd-label">Host</span>
          </button>
        </li>
        <li>
          <button className="menu-item" onClick={doReset}>
            <span className="body">Start the demo over</span>
            <span className="kd-label">Reset demo</span>
          </button>
        </li>
      </ul>
    </Sheet>
  );
}
