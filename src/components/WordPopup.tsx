import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { LookupState } from '../lib/useLookup';
import type { PopupParts } from '../lib/popupSettings';
import { PopupContent } from './PopupContent';

interface Props {
  /** The highlighted word element. */
  anchor: HTMLElement;
  /** The positioned element the popup lives in (offsetParent of the word). */
  container: HTMLElement;
  state: LookupState;
  /** Which details to show. */
  parts: PopupParts;
}

const GAP = 10;
/** The bar at the top of the screen, which would cover the popup. */
const TOP_BAR = 64;

/** Places a popup above the word (or below it if there is no room), kept inside the container, with its arrow on the word. */
export function usePopupPosition(ref: RefObject<HTMLElement>, anchor: HTMLElement, container: HTMLElement) {
  useLayoutEffect(() => {
    const pop = ref.current;
    if (!pop) return;
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    const center = anchor.offsetLeft + anchor.offsetWidth / 2;
    const left = Math.max(0, Math.min(center - pw / 2, container.clientWidth - pw));
    const fitsAbove = anchor.getBoundingClientRect().top - ph - GAP > TOP_BAR;
    const top = fitsAbove ? anchor.offsetTop - ph - GAP : anchor.offsetTop + anchor.offsetHeight + GAP;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.setProperty('--arrow-x', `${center - left}px`);
    pop.dataset.placement = fitsAbove ? 'above' : 'below';
  });
}

export function WordPopup({ anchor, container, state, parts }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  usePopupPosition(ref, anchor, container);

  const word = state.status === 'done' ? state.result.word : state.status === 'idle' ? anchor.textContent ?? '' : state.word;

  return (
    <div ref={ref} className="popup" role="status" aria-live="polite">
      <PopupContent word={word} state={state} parts={parts} />
    </div>
  );
}
