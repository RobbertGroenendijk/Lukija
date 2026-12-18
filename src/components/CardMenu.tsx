import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ConfirmDialog } from './ConfirmDialog';

interface Props {
  id: string;
  title: string;
  onDelete: () => void;
}

/**
 * Edit and delete for a text the user added, behind one button in the card's top right corner: the same place as
 * the download button on a sample text, so both kinds of card have the same shape.
 */
export function CardMenu({ id, title, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('.select-option')?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  /** Escape closes; the arrow keys move between the items. */
  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('.select-option') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
  };

  return (
    <div
      ref={root}
      className="card-menu"
      onKeyDown={onKeyDown}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        className="card-menu-button"
        aria-label={`Options for "${title}"`}
        title="Edit or delete"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor">
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
        </svg>
      </button>
      {open && (
        <div ref={menu} className="card-menu-list" role="menu" aria-label={title}>
          <a className="select-option" role="menuitem" href={`#/edit/${encodeURIComponent(id)}`} onClick={() => setOpen(false)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M4.500 19.500l.9-4.100L15.600 5.200a1.800 1.800 0 0 1 2.600 0l.6.6a1.800 1.800 0 0 1 0 2.600L8.600 18.600ZM13.700 7.100l3.200 3.200"
                fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
            Edit
          </a>
          <button
            type="button"
            className="select-option card-menu-delete"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M4 7h16M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.300 11v5M13.700 11v5"
                fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
            Delete
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        title={`Delete "${title}"?`}
        text="The text and your translations of it are removed from this device. This can't be undone."
        confirmLabel="Delete"
        cancelLabel="Keep it"
        onConfirm={() => {
          setConfirming(false);
          onDelete();
        }}
        onCancel={() => {
          setConfirming(false);
          button.current?.focus({ preventScroll: true });
        }}
      />
    </div>
  );
}
