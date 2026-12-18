import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
}

/** Asks whether to leave a form that has unsaved changes. */
export function LeaveDialog({ open, onStay, onDiscard }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const stay = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      stay.current?.focus(); // the safe choice
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="leave-title"
      aria-describedby="leave-text"
      onCancel={(e) => {
        e.preventDefault(); // Escape: stay
        onStay();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onStay(); // a click on the backdrop
      }}
    >
      {/* The padding sits on this box, so a click on the dialog itself is always the backdrop. */}
      <div className="dialog-body">
        <h2 id="leave-title">Leave without saving?</h2>
        <p id="leave-text">Your changes to this text will be lost.</p>
        <div className="dialog-actions">
          <button className="button danger" type="button" onClick={onDiscard}>
            Discard changes
          </button>
          <button className="button primary" type="button" onClick={onStay} ref={stay}>
            Keep editing
          </button>
        </div>
      </div>
    </dialog>
  );
}
