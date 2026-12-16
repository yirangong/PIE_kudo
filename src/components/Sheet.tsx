import { createPortal } from 'react-dom';
import { useEffect, useRef, type ReactNode } from 'react';

/**
 * A bottom sheet inside the phone. Traps focus, closes on Escape and returns
 * focus to whatever opened it.
 */
export function Sheet({
  label,
  onClose,
  className = 'sheet-plain',
  children,
}: {
  label: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () =>
      Array.from(
        el?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      const dialogs = document.querySelectorAll('.sheet-layer > [role=dialog]');
      if (el !== dialogs[dialogs.length - 1]) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A bib can open from inside a proposal. Keep both layers relative to the phone.
  return createPortal(
    <div className="sheet-layer" onClick={event => event.stopPropagation()}>
      <button className="scrim" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <div ref={ref} className={`sheet ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>,
    document.querySelector('.phone') ?? document.body,
  );
}
