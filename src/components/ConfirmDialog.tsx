import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  title: string;
  text: string;
  /** The button that does the irreversible thing, e.g. "Delete". */
  confirmLabel: string;
  /** The safe choice, which has the focus. */
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before something that can't be undone. Escape and a click next to it count as cancel. */
export function ConfirmDialog({ open, title, text, confirmLabel, cancelLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancel.current?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-text"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCancel(); // a click on the backdrop
      }}
    >
      {/* The padding sits on this box, so a click on the dialog itself is always the backdrop. */}
      <div className="dialog-body">
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-text">{text}</p>
        <div className="dialog-actions">
          <button className="button danger" type="button" onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button className="button primary" type="button" onClick={onCancel} ref={cancel}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
