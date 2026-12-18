import { index } from 'virtual:library';
import { useCallback, useEffect, useState } from 'react';
import type { ReadingText, TextContent, TextMeta } from '../types';
import { categoryOf } from '../types';
import { loadText } from './offlineTexts';
import { cefrRank, textLevel } from './readingLevel';
import { tokenize, wordsOf } from './tokenize';

/** Everything the library shows about the sample texts. The texts themselves load when opened. */
export const SAMPLES: TextMeta[] = index;

/** The same information for a text the user added. */
export function metaOf(text: ReadingText): TextMeta {
  const category = categoryOf(text);
  return {
    id: text.id,
    title: text.title,
    subtitle: text.subtitle,
    ...textLevel(text),
    language: text.language,
    category,
    topics: [],
    madeBy: { text: 'human', translations: 'human' },
    words: wordsOf(tokenize(text.body, category)).length,
    custom: true,
  };
}

/** Easiest first; within a level, shorter texts first. */
export function byLevel(a: TextMeta, b: TextMeta): number {
  return cefrRank(a.cefr) - cefrRank(b.cefr) || a.words - b.words;
}

export type TextState = { status: 'loading' } | { status: 'ready'; content: TextContent } | { status: 'error' };

const loaded = new Map<string, TextContent>();

/** Loads the contents of a sample text. A text the user added is passed in, and is ready at once. */
export function useTextContent(id: string | undefined, own: ReadingText | undefined): TextState & { retry: () => void } {
  const [result, setResult] = useState<{ id: string; state: TextState } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!id || own || loaded.has(id)) return;
    let cancelled = false;
    setResult(null);
    loadText(id).then(
      (content) => {
        loaded.set(id, content);
        if (!cancelled) setResult({ id, state: { status: 'ready', content } });
      },
      () => !cancelled && setResult({ id, state: { status: 'error' } }),
    );
    return () => {
      cancelled = true;
    };
  }, [id, own, attempt]);

  const content = own ?? (id ? loaded.get(id) : undefined);
  if (content) return { status: 'ready', content, retry };
  // Ignore the result of a text that was open before this one.
  return { ...(result && result.id === id ? result.state : { status: 'loading' as const }), retry };
}
