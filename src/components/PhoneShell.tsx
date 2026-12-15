import { useEffect } from 'react';
import { BatteryFull, CellSignalFull, WifiHigh } from '@phosphor-icons/react';
import { Outlet } from 'react-router-dom';
import { useStore } from '../state/store';
import { DemoMenu } from './DemoMenu';

/** 390 × 844 on desktop, edge to edge on a phone. */
export function PhoneShell() {
  const { now, demoOpen, setDemoOpen } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea');
      if (e.shiftKey && e.key.toLowerCase() === 'd' && !typing) setDemoOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setDemoOpen]);

  return (
    <div className="stage">
      <main className="phone">
        <div className="preview-status" aria-hidden="true">
          <time>{now.time}</time>
          <span><CellSignalFull weight="fill" /><WifiHigh weight="bold" /><BatteryFull weight="fill" /></span>
        </div>
        <Outlet />
        <div className="preview-home" aria-hidden="true" />
        {demoOpen && <DemoMenu />}
      </main>
      <p className="stage-note body-s muted">
        <button className="kd-btn kd-btn-text" onClick={() => setDemoOpen(true)}>
          Demo controls
        </button>
        <span>or hold the wordmark, or press Shift+D</span>
      </p>
    </div>
  );
}
