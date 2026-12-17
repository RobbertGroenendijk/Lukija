import { useEffect, useRef, useState } from 'react';
import { canSaveOffline, removeOffline, saveOffline, useOfflineTexts } from '../lib/offlineTexts';

interface Props {
  id: string;
  title: string;
  /** Only the icon, for on a card. */
  compact?: boolean;
}

const LABELS = { none: 'Download', saving: 'Downloading…', saved: 'Available offline', failed: "Couldn't download. Try again" };

/** Downloads a sample text. Once it is on the device, this is its "Available offline" mark, which can remove it again. */
export function OfflineButton({ id, title, compact }: Props) {
  const status = useOfflineTexts().get(id) ?? 'none';
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const remove = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    remove.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  if (!canSaveOffline) return null;

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={root}
      className={`offline offline-${status}${compact ? ' compact' : ''}`}
      onKeyDown={(e) => e.key === 'Escape' && open && close()}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        className="offline-button"
        aria-label={compact ? `${LABELS[status]}: ${title}` : undefined}
        title={compact ? LABELS[status] : undefined}
        aria-expanded={status === 'saved' ? open : undefined}
        aria-busy={status === 'saving'}
        onClick={() => {
          if (status === 'saved') setOpen(!open);
          else if (status !== 'saving') saveOffline(id);
        }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle className="offline-ring" cx="12" cy="12" r="9.5" />
          {status !== 'saving' && <path className="offline-arrow" d="M12 7.500v8.500M8.500 12.700 12 16.200l3.500-3.500" />}
        </svg>
        {!compact && <span aria-live="polite">{LABELS[status]}</span>}
      </button>
      {open && status === 'saved' && (
        <div className="offline-menu">
          <button
            ref={remove}
            type="button"
            className="select-option"
            onClick={() => {
              close();
              removeOffline([id]);
            }}
          >
            Remove download
          </button>
        </div>
      )}
    </div>
  );
}
