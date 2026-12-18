import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { TextContent, TextMeta } from '../types';
import { normalizeWord, tokenize, wordsOf } from '../lib/tokenize';
import type { Token } from '../lib/tokenize';
import { useLookup } from '../lib/useLookup';
import { prefetchOnline } from '../lib/translate';
import { BASE_LANGUAGE, READING_LANGUAGE } from '../config/languages';
import type { PopupParts } from '../lib/popupSettings';
import { WordPopup } from './WordPopup';

/** How long a finger must rest on a word before it counts as "holding". */
const HOLD_MS = 300;
/** Finger movement (px) allowed before a touch is treated as a scroll. */
const MOVE_TOLERANCE = 10;
/** Browsers fire emulated mouse events after touches; ignore them for this long. */
const IGNORE_MOUSE_AFTER_TOUCH_MS = 800;

function wordIndexAt(target: EventTarget | null): number | null {
  const el = (target as Element | null)?.closest?.('[data-i]') as HTMLElement | null;
  return el ? Number(el.dataset.i) : null;
}

interface Props {
  text: TextContent & Pick<TextMeta, 'language' | 'category' | 'custom'>;
  popupParts: PopupParts;
  /** Skip the built-in glossary and always look words up online. */
  onlineOnly?: boolean;
  /** Without a connection, words are not looked up in advance. */
  connected?: boolean;
  /** Show the spoken-language version, when the text has one. */
  spoken?: boolean;
}

export function Reader({ text, popupParts, onlineOnly = false, connected = true, spoken = false }: Props) {
  const { category } = text;
  const isConversation = category === 'conversation';
  const version = spoken ? text.spoken : undefined;
  const body = version?.body ?? text.body;
  const blocks = useMemo(() => tokenize(body, category), [body, category]);
  const words = useMemo(() => wordsOf(blocks), [blocks]);

  // In a conversation, the first speaker's lines go on the left, the second's on
  // the right, and so on, like a chat.
  const speakerSide = useMemo(() => {
    const order: string[] = [];
    for (const b of blocks) {
      const name = b.speaker && normalizeWord(b.speaker.name);
      if (name && !order.includes(name)) order.push(name);
    }
    return (name: string) => (order.indexOf(normalizeWord(name)) % 2 === 0 ? 'left' : 'right');
  }, [blocks]);

  const [active, setActive] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const lastTouch = useRef(0);
  const clearTimer = useRef<number>();

  const activeWord = active === null ? null : words[active] ?? null;
  // Memoised, because the lookup and prefetch effects re-run when it changes.
  const glossary = useMemo(() => {
    if (onlineOnly) return undefined;
    return version ? { ...text.glossary, ...version.glossary } : text.glossary;
  }, [onlineOnly, version, text.glossary]);
  const lookup = useLookup(activeWord, glossary, text.custom ? 'own' : 'glossary');

  // ---- Prefetch: look up every word online as soon as the text opens ------
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    // Words covered by the built-in glossary never need an online lookup.
    const toFetch = words.filter((w) => !glossary?.[normalizeWord(w)]?.translation);
    setProgress(null);
    if (!connected) return;
    const controller = new AbortController();
    prefetchOnline(toFetch, READING_LANGUAGE, BASE_LANGUAGE, {
      signal: controller.signal,
      onProgress: (done, total) => setProgress(total ? { done, total } : null),
    });
    // Leaving the text stops queueing new lookups.
    return () => controller.abort();
  }, [words, glossary, connected]);

  // ---- Mouse: hover a word to translate it --------------------------------
  const touchedRecently = () => Date.now() - lastTouch.current < IGNORE_MOUSE_AFTER_TOUCH_MS;

  const onMouseOver = (e: MouseEvent) => {
    if (touchedRecently()) return;
    const i = wordIndexAt(e.target);
    window.clearTimeout(clearTimer.current);
    if (i !== null) setActive(i);
    // Short grace period so moving across the space between words doesn't flicker.
    else clearTimer.current = window.setTimeout(() => setActive(null), 150);
  };

  const onMouseLeave = () => {
    if (touchedRecently()) return;
    window.clearTimeout(clearTimer.current);
    setActive(null);
  };

  // ---- Touch: press and hold a word (and slide to other words) ------------
  // Native listeners, because touchmove must be non-passive to stop scrolling
  // while the finger is held on the text.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;

    let timer: number | undefined;
    let holding = false;
    let moved = false;
    let start: { x: number; y: number; i: number | null } | null = null;

    const onStart = (e: TouchEvent) => {
      lastTouch.current = Date.now();
      window.clearTimeout(timer);
      if (e.touches.length !== 1) {
        start = null;
        return;
      }
      const t = e.touches[0];
      const i = wordIndexAt(e.target);
      start = { x: t.clientX, y: t.clientY, i };
      moved = false;
      timer = window.setTimeout(() => {
        holding = true;
        if (i !== null) {
          setActive(i);
          navigator.vibrate?.(10);
        }
      }, HOLD_MS);
    };

    const onMove = (e: TouchEvent) => {
      lastTouch.current = Date.now();
      const t = e.touches[0];
      if (holding) {
        e.preventDefault(); // keep the page still while sliding across words
        const i = wordIndexAt(document.elementFromPoint(t.clientX, t.clientY));
        if (i !== null) setActive(i);
      } else if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > MOVE_TOLERANCE) {
        moved = true; // it's a scroll, not a hold
        window.clearTimeout(timer);
      }
    };

    const onEnd = () => {
      lastTouch.current = Date.now();
      window.clearTimeout(timer);
      if (!holding && start && !moved) {
        // A quick tap toggles the tapped word; tapping elsewhere dismisses.
        const i = start.i;
        setActive((prev) => (i !== null && prev !== i ? i : null));
      }
      // After a hold the translation stays visible until the next tap.
      holding = false;
      start = null;
    };

    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('touchend', onEnd);
    el.addEventListener('touchcancel', onEnd);
    return () => {
      window.clearTimeout(timer);
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  // ---- Keyboard: arrows move between words, Escape closes -----------------
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const step = e.key === 'ArrowRight' ? 1 : -1;
      setActive((prev) =>
        prev === null ? (step > 0 ? 0 : words.length - 1) : Math.min(words.length - 1, Math.max(0, prev + step)),
      );
    } else if (e.key === 'Escape') {
      setActive(null);
    }
  };

  const anchor = active === null ? null : bodyRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`) ?? null;

  const renderTokens = (tokens: Token[]) =>
    tokens.map((t, k) =>
      t.kind === 'word' ? (
        <span key={k} data-i={t.index} className={t.index === active ? 'word active' : 'word'}>
          {t.text}
        </span>
      ) : (
        <span key={k}>{t.text}</span>
      ),
    );

  return (
    <>
      {progress && (
        <div className={progress.done < progress.total ? 'prefetch' : 'prefetch ready'} aria-live="polite">
          {progress.done < progress.total
            ? `Preparing translations… ${progress.done} of ${progress.total} words`
            : 'All translations are ready.'}
          <span className="prefetch-bar" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
        </div>
      )}
      <div
        ref={bodyRef}
        className="reader-body"
        lang={text.language}
        tabIndex={0}
        aria-label="Reading text. Use the left and right arrow keys to translate word by word."
        onMouseOver={onMouseOver}
        onMouseLeave={onMouseLeave}
        onKeyDown={onKeyDown}
        onContextMenu={(e) => e.preventDefault()}
      >
        {isConversation ? (
          <div className="conversation">
            {blocks.map((block, b) =>
              block.speaker ? (
                <div key={b} className={`turn turn-${speakerSide(block.speaker.name)}`}>
                  <div className="turn-speaker">{renderTokens(block.speaker.tokens)}</div>
                  <div className="turn-line">{renderTokens(block.tokens)}</div>
                </div>
              ) : (
                <p key={b} className="turn-narration">{renderTokens(block.tokens)}</p>
              ),
            )}
          </div>
        ) : (
          blocks.map((block, b) => <p key={b}>{renderTokens(block.tokens)}</p>)
        )}
        {anchor && bodyRef.current && <WordPopup anchor={anchor} container={bodyRef.current} state={lookup} parts={popupParts} />}
      </div>
    </>
  );
}
