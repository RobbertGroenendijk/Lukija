import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { TextContent, TextMeta } from '../types';
import { normalizeWord, tokenize, wordsOf } from '../lib/tokenize';
import type { Token } from '../lib/tokenize';
import { isCorrect, isQuestion, pickGaps, shortEnglish } from '../lib/game';
import { useLookup } from '../lib/useLookup';
import { getCachedOnline, lookupGlossary, prefetchOnline } from '../lib/translate';
import { BASE_LANGUAGE, READING_LANGUAGE } from '../config/languages';
import type { PopupParts } from '../lib/popupSettings';
import { GapBox } from './GapBox';
import type { GapState } from './GapBox';
import { WordPopup } from './WordPopup';

/** How long a finger must rest on a word before it counts as "holding". */
const HOLD_MS = 300;
/** Finger movement (px) allowed before a touch is treated as a scroll. */
const MOVE_TOLERANCE = 10;
/** Browsers fire emulated mouse events after touches; ignore them for this long. */
const IGNORE_MOUSE_AFTER_TOUCH_MS = 800;

/** Game mode's English words and its typing box handle their own clicks and taps. */
function isGameControl(target: EventTarget | null): boolean {
  return !!(target as Element | null)?.closest?.('.gap, .gap-box');
}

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
  /** Game mode: one word of each sentence is shown in English, to be typed in Finnish. */
  game?: boolean;
}

export function Reader({ text, popupParts, onlineOnly = false, connected = true, spoken = false, game = false }: Props) {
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

  // A tap or click pins a word: its translation stays until the next tap or click. Hovering with the mouse or
  // holding a finger on a word shows that word only for as long as it lasts, then the pinned word (if any) is back.
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const active = held ?? hovered ?? pinned;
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

  // ---- Game mode: some words in English, to be typed in Finnish ------------
  // Uses the glossary even when the reader chose online translations; words without one use the online cache.
  const gameGlossary = useMemo(
    () => (version ? { ...text.glossary, ...version.glossary } : text.glossary),
    [version, text.glossary],
  );
  const lookupKnown = (word: string) =>
    lookupGlossary(word, gameGlossary, 'own') ?? getCachedOnline(word, READING_LANGUAGE, BASE_LANGUAGE);
  const [round, setRound] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const gaps = useMemo(
    // Names and loanwords whose English is the same word would be no question at all.
    () => (game ? pickGaps(blocks, round, (w) => isQuestion(w, lookupKnown(w)?.translation)) : new Set<number>()),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the cache only grows; the gaps stay put for a round
    [game, blocks, round, gameGlossary],
  );
  const [answers, setAnswers] = useState<Record<number, GapState>>({});
  const [asking, setAsking] = useState<number | null>(null);
  const gapCount = gaps.size;
  const solved = [...gaps].filter((i) => answers[i]?.status === 'solved').length;
  const shown = [...gaps].filter((i) => answers[i]?.status === 'shown').length;
  const isOpenGap = (i: number) => gaps.has(i) && answers[i]?.status !== 'solved' && answers[i]?.status !== 'shown';
  const answerOf = (i: number): GapState => answers[i] ?? { answer: '', status: 'open' };
  const setAnswer = (i: number, change: Partial<GapState>) => setAnswers((a) => ({ ...a, [i]: { ...answerOf(i), ...a[i], ...change } }));

  const onType = (i: number, answer: string) => {
    const word = words[i];
    if (isCorrect(answer, word)) {
      setAnswer(i, { answer: word, status: 'solved' });
      setAsking(null);
      bodyRef.current?.focus({ preventScroll: true });
      return;
    }
    // Checked as soon as the answer is as long as the word; shorter, it may still be on its way.
    setAnswer(i, { answer, status: answer.trim().length >= word.length ? 'wrong' : 'open' });
  };

  const onCheck = (i: number) => {
    const a = answerOf(i);
    if (a.status === 'open' && a.answer.trim()) setAnswer(i, { status: 'wrong' });
  };

  const showWord = (i: number) => {
    setAnswer(i, { answer: words[i], status: 'shown' });
    setAsking(null);
    bodyRef.current?.focus({ preventScroll: true });
  };

  const newRound = () => {
    setAnswers({});
    setAsking(null);
    setRound((r) => r + 1);
  };

  // A click or tap outside the box closes it; what was typed stays.
  useEffect(() => {
    if (asking === null) return;
    const onOutside = (e: PointerEvent) => {
      const el = e.target as Element;
      if (!el.closest?.('.gap-box') && !el.closest?.(`[data-gap="${asking}"]`)) setAsking(null);
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [asking]);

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

  // ---- Mouse: hover shows a word, a click pins it --------------------------
  const touchedRecently = () => Date.now() - lastTouch.current < IGNORE_MOUSE_AFTER_TOUCH_MS;

  const onMouseOver = (e: MouseEvent) => {
    if (touchedRecently()) return;
    const i = wordIndexAt(e.target);
    window.clearTimeout(clearTimer.current);
    if (i !== null) setHovered(i);
    // Short grace period so moving across the space between words doesn't flicker.
    else clearTimer.current = window.setTimeout(() => setHovered(null), 150);
  };

  const onMouseLeave = () => {
    if (touchedRecently()) return;
    window.clearTimeout(clearTimer.current);
    setHovered(null);
  };

  /** Clicking a word pins it; clicking the pinned word again, or anywhere else, closes it. */
  const onClick = (e: MouseEvent) => {
    if (touchedRecently()) return; // taps are handled below
    if (isGameControl(e.target)) return;
    const i = wordIndexAt(e.target);
    setPinned((prev) => (i !== null && prev !== i ? i : null));
  };

  // A click or tap outside the text closes a pinned translation too.
  useEffect(() => {
    if (pinned === null) return;
    const onOutside = (e: PointerEvent) => {
      if (!bodyRef.current?.contains(e.target as Node)) setPinned(null);
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [pinned]);

  // ---- Touch: a tap pins a word; holding shows words only while held -------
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
      if (isGameControl(e.target)) {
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
          setHeld(i);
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
        if (i !== null) setHeld(i);
      } else if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > MOVE_TOLERANCE) {
        moved = true; // it's a scroll, not a hold
        window.clearTimeout(timer);
      }
    };

    const onEnd = () => {
      lastTouch.current = Date.now();
      window.clearTimeout(timer);
      if (holding) {
        setHeld(null); // letting go hides it again
      } else if (start && !moved) {
        // A tap pins the tapped word; tapping it again, or next to the words, closes it.
        const i = start.i;
        setPinned((prev) => (i !== null && prev !== i ? i : null));
      }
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
    if ((e.target as Element).closest('.gap, .gap-box')) return; // game mode handles its own keys
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const step = e.key === 'ArrowRight' ? 1 : -1;
      setHovered(null);
      setPinned((prev) =>
        prev === null ? (step > 0 ? 0 : words.length - 1) : Math.min(words.length - 1, Math.max(0, prev + step)),
      );
    } else if (e.key === 'Escape') {
      setPinned(null);
    }
  };

  // While the game's box is open, it is the only popup.
  const anchor =
    active === null || asking !== null ? null : bodyRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`) ?? null;
  const gapAnchor = asking === null ? null : bodyRef.current?.querySelector<HTMLElement>(`[data-gap="${asking}"]`) ?? null;

  const renderGap = (i: number) => {
    const english = shortEnglish(lookupKnown(words[i])?.translation ?? '', words[i]);
    const a = answerOf(i);
    return (
      <button
        type="button"
        className={`gap${a.status === 'wrong' ? ' wrong' : ''}${asking === i ? ' asking' : ''}`}
        data-gap={i}
        lang="en"
        aria-expanded={asking === i}
        aria-label={`${english}: type it in Finnish`}
        onClick={() => {
          setPinned(null);
          setHovered(null);
          setAsking((p) => (p === i ? null : i));
        }}
      >
        {english}
      </button>
    );
  };

  const renderTokens = (tokens: Token[]) =>
    tokens.map((t, k) =>
      t.kind === 'word' && isOpenGap(t.index) ? (
        <span key={k}>{renderGap(t.index)}</span>
      ) : t.kind === 'word' ? (
        <span
          key={k}
          data-i={t.index}
          className={`word${t.index === active && asking === null ? ' active' : ''}${gaps.has(t.index) ? ` filled-${answers[t.index]?.status}` : ''}`}
        >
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
      {game && (
        <div className="game-bar" role="status">
          <span>
            {gapCount === 0
              ? 'This text has no translations to play with yet.'
              : solved + shown < gapCount
                ? `Find the Finnish words: ${solved + shown} of ${gapCount}`
                : shown
                  ? `Done! ${solved} of ${gapCount} on your own`
                  : `Done! All ${gapCount} right`}
          </span>
          <button type="button" className="button game-new" onClick={newRound}>New words</button>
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
        onClick={onClick}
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
        {anchor && bodyRef.current && (
          <WordPopup anchor={anchor} container={bodyRef.current} state={lookup} parts={popupParts} />
        )}
        {gapAnchor && bodyRef.current && asking !== null && (
          <GapBox
            key={asking}
            anchor={gapAnchor}
            container={bodyRef.current}
            word={words[asking]}
            english={shortEnglish(lookupKnown(words[asking])?.translation ?? '', words[asking])}
            lemma={lookupKnown(words[asking])?.lemma}
            state={answerOf(asking)}
            onType={(v) => onType(asking, v)}
            onCheck={() => onCheck(asking)}
            onHint={() => setAnswer(asking, { hint: true })}
            onShow={() => showWord(asking)}
            onClose={() => {
              setAsking(null);
              bodyRef.current?.querySelector<HTMLElement>(`[data-gap="${asking}"]`)?.focus();
            }}
          />
        )}
      </div>
    </>
  );
}
