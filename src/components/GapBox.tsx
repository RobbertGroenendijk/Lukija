import { useEffect, useRef } from 'react';
import { usePopupPosition } from './WordPopup';

export type GapState = { answer: string; status: 'open' | 'wrong' | 'solved' | 'shown'; hint?: boolean };

interface Props {
  /** The highlighted English word. */
  anchor: HTMLElement;
  container: HTMLElement;
  /** The Finnish word to find. */
  word: string;
  english: string;
  /** The word's base form, if the glossary knows it: the hint. */
  lemma?: string;
  state: GapState;
  onType: (answer: string) => void;
  /** Enter: check what is typed now, even if it is shorter than the word. */
  onCheck: () => void;
  onHint: () => void;
  onShow: () => void;
  onClose: () => void;
}

/** A hint that helps without giving the word away: its base form, or else its first letter and length. */
function hintFor(word: string, lemma?: string) {
  if (lemma && lemma.toLocaleLowerCase('fi') !== word.toLocaleLowerCase('fi')) return { label: 'Base form', text: lemma };
  return { label: 'Starts with', text: `${word[0]}${' _'.repeat(word.length - 1)}` };
}

/** Game mode: the box in which the Finnish word for a highlighted English word is typed. */
export function GapBox({ anchor, container, word, english, lemma, state, onType, onCheck, onHint, onShow, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  usePopupPosition(ref, anchor, container);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);

  const hint = hintFor(word, lemma);
  const wrong = state.status === 'wrong';

  return (
    <div
      ref={ref}
      className="popup gap-box"
      role="dialog"
      aria-label={`The Finnish word for “${english}”`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <label className="gap-box-label" htmlFor="gap-answer">
        In Finnish: <span lang="en">“{english}”</span>
      </label>
      <input
        ref={input}
        id="gap-answer"
        className={wrong ? 'gap-input wrong' : 'gap-input'}
        lang="fi"
        value={state.answer}
        aria-invalid={wrong}
        aria-describedby="gap-feedback"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => onType(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onCheck();
          }
        }}
      />
      <p id="gap-feedback" className="gap-feedback" role="status">
        {wrong ? 'Not quite. Try again.' : null}
      </p>
      {state.hint && (
        <p className="gap-hint-text">
          {hint.label}: <strong lang="fi">{hint.text}</strong>
        </p>
      )}
      <div className="gap-box-actions">
        {!state.hint && (
          <button type="button" className="popup-button" onClick={onHint}>
            Hint
          </button>
        )}
        <button type="button" className="popup-button" onClick={onShow}>
          Show the word
        </button>
      </div>
    </div>
  );
}
