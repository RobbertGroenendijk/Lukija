import { useCallback, useState } from 'react';
import type { Category, Glossary, ReadingText } from '../types';
import { READING_LANGUAGE } from '../config/languages';
import type { Cefr } from './readingLevel';

/** What the user fills in. Without a level, the text's level is estimated automatically. */
export interface TextInput {
  title: string;
  body: string;
  category: Category;
  cefr?: Cefr;
}

const KEY = 'lukija.customTexts.v1';

function load(): ReadingText[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function clean({ title, body, category, cefr }: TextInput): TextInput {
  return { title: title.trim() || 'Untitled text', body: body.trim(), category, cefr };
}

/** Texts the user pasted in themselves, persisted in localStorage. */
export function useCustomTexts() {
  const [texts, setTexts] = useState<ReadingText[]>(load);

  const persist = (next: ReadingText[]) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  };

  const add = useCallback((input: TextInput): ReadingText => {
    const text: ReadingText = {
      id: `custom-${Date.now().toString(36)}`,
      language: READING_LANGUAGE,
      custom: true,
      ...clean(input),
    };
    setTexts((prev) => persist([text, ...prev]));
    return text;
  }, []);

  /** Changes a text in place: it keeps its address, its position and its read mark. */
  const update = useCallback((id: string, input: TextInput) => {
    setTexts((prev) => persist(prev.map((t) => (t.id === id ? { ...t, ...clean(input) } : t))));
  }, []);

  /** Saves the user's own translations of the words in a text. */
  const setGlossary = useCallback((id: string, glossary: Glossary) => {
    setTexts((prev) => persist(prev.map((t) => (t.id === id ? { ...t, glossary } : t))));
  }, []);

  const remove = useCallback((id: string) => {
    setTexts((prev) => persist(prev.filter((t) => t.id !== id)));
  }, []);

  return { texts, add, update, setGlossary, remove };
}
