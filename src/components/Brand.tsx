import { useRef, type ReactNode } from 'react';
import { useStore } from '../state/store';

/** The lane mark at 16px: how the agent is identified. Swaps for Night. */
export function LaneMark() {
  return (
    <>
      <img className="lane-mark kd-only-light" src="./logos/kudos-lane-mark.svg" alt="" />
      <img className="lane-mark kd-only-dark" src="./logos/kudos-lane-mark-night.svg" alt="" />
    </>
  );
}

/** Wordmark. Long-press (or Shift+D anywhere) opens the hidden demo controls. */
export function Wordmark() {
  const { setDemoOpen } = useStore();
  const timer = useRef<number | undefined>(undefined);
  const start = () => {
    timer.current = window.setTimeout(() => setDemoOpen(true), 700);
  };
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <span
      className="wordmark-btn"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="kd-wordmark small">Kudos</span>
    </span>
  );
}

/** Title with the italic turn: "A shakeout <em>before bib pickup</em>". */
export function EventTitle({ title, italic }: { title: string; italic: string }): ReactNode {
  return (
    <>
      {title}
      {italic ? (
        <>
          {' '}
          <em>{italic}</em>
        </>
      ) : null}
    </>
  );
}

export function Avatar({ name, large }: { name: string; large?: boolean }) {
  const words = name.trim().split(/\s+/);
  const initials = words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : '');
  const tone = Array.from(name).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 4;
  return (
    <span data-tone={tone} className={`avatar${large ? ' large' : ''}`} aria-hidden="true">
      {initials.toUpperCase()}
    </span>
  );
}
