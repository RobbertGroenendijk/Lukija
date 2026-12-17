import { useEffect, useState } from 'react';
import type { Glossary, LookupResult } from '../types';
import { BASE_LANGUAGE, READING_LANGUAGE } from '../config/languages';
import { NotFoundError, getCachedOnline, isKnownMissing, isPending, lookupGlossary, lookupOnline } from './translate';

export type LookupState =
  | { status: 'idle' }
  | { status: 'loading'; word: string }
  | { status: 'done'; result: LookupResult }
  | { status: 'notfound'; word: string }
  | { status: 'error'; word: string; message: string };

/** Delay before hitting the network, so sweeping over words doesn't fire a request per word. */
const ONLINE_DELAY_MS = 250;

export function useLookup(word: string | null, glossary?: Glossary, source?: 'glossary' | 'own'): LookupState {
  const [state, setState] = useState<LookupState>({ status: 'idle' });

  useEffect(() => {
    if (!word) {
      setState({ status: 'idle' });
      return;
    }
    const known = lookupGlossary(word, glossary, source) ?? getCachedOnline(word, READING_LANGUAGE, BASE_LANGUAGE);
    if (known) {
      setState({ status: 'done', result: known });
      return;
    }
    if (isKnownMissing(word, READING_LANGUAGE, BASE_LANGUAGE)) {
      setState({ status: 'notfound', word });
      return;
    }

    let cancelled = false;
    setState({ status: 'loading', word });
    // If the background prefetch is already fetching this word, join it without waiting.
    const delay = isPending(word, READING_LANGUAGE, BASE_LANGUAGE) ? 0 : ONLINE_DELAY_MS;
    const timer = setTimeout(() => {
      lookupOnline(word, READING_LANGUAGE, BASE_LANGUAGE)
        .then((result) => !cancelled && setState({ status: 'done', result }))
        .catch((e: Error) => {
          if (cancelled) return;
          setState(e instanceof NotFoundError ? { status: 'notfound', word } : { status: 'error', word, message: e.message });
        });
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [word, glossary, source]);

  return state;
}
