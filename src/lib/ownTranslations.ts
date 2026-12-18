import type { Category, Glossary } from '../types';
import { normalizeWord, tokenize } from './tokenize';
import type { Token } from './tokenize';

/** The distinct word forms of a text that can be given a translation. Speaker names are left out. */
export function wordForms(body: string, category: Category): string[] {
  const forms = tokenize(body, category).flatMap((b) =>
    b.tokens.flatMap((t) => (t.kind === 'word' ? [normalizeWord(t.text)] : [])),
  );
  return [...new Set(forms)];
}

/** How many of the text's words have a translation. The glossary may also hold words since removed from the text. */
export function countTranslated(body: string, category: Category, glossary: Glossary | undefined) {
  const forms = wordForms(body, category);
  return { done: forms.filter((f) => glossary?.[f]?.translation).length, total: forms.length };
}

/** One word of the text, with the punctuation that belongs to it. */
export interface WordCell {
  index: number;
  word: string;
  before: string;
  after: string;
}

export function wordCells(tokens: Token[]): WordCell[] {
  const cells: WordCell[] = [];
  let before = '';
  for (const t of tokens) {
    if (t.kind === 'word') {
      cells.push({ index: t.index, word: t.text, before, after: '' });
      before = '';
      continue;
    }
    const previous = cells[cells.length - 1];
    if (!previous) {
      before = t.text.trimStart();
      continue;
    }
    // Between two words: what follows the last space (an opening quote) goes with the next word.
    const split = t.text.search(/\S*$/);
    const spaced = /\s/.test(t.text);
    previous.after = (spaced ? t.text.slice(0, split) : t.text).trimEnd();
    before = spaced ? t.text.slice(split) : '';
  }
  // After the last word, everything belongs to that word.
  const last = cells[cells.length - 1];
  if (last && before) last.after += ` ${before}`;
  return cells;
}
