import { normalizeWord } from './tokenize';
import type { Block } from './tokenize';

/** Ends a sentence: a full stop, question mark, exclamation mark or ellipsis. */
const SENTENCE_END = /[.!?…]/;

/** A small seeded random generator, so the same round keeps the same gaps while the page re-renders. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const startsLower = (word: string) => word[0] !== word[0].toLocaleUpperCase('fi');

/**
 * The words game mode shows in English: one random word from each sentence, out of the words that have a
 * translation (`canAsk`). Speaker names are never chosen. Words starting with a capital (mostly names) are only
 * chosen when a sentence has nothing else, and the very first word of the text is skipped, because a story shows
 * it as a large first letter.
 */
export function pickGaps(blocks: Block[], seed: number, canAsk: (word: string) => boolean): Set<number> {
  const next = random(seed);
  const gaps = new Set<number>();
  let first = true;

  for (const block of blocks) {
    let sentence: { index: number; text: string }[] = [];
    const close = () => {
      const usable = sentence.filter((w) => (!first || w.index !== sentence[0].index) && canAsk(w.text));
      first = false;
      const lower = usable.filter((w) => startsLower(w.text) && w.text.length > 1);
      const pool = lower.length ? lower : usable;
      if (pool.length) gaps.add(pool[Math.floor(next() * pool.length)].index);
      sentence = [];
    };
    for (const token of block.tokens) {
      if (token.kind === 'word') sentence.push({ index: token.index, text: token.text });
      else if (SENTENCE_END.test(token.text) && sentence.length) close();
    }
    if (sentence.length) close();
  }
  return gaps;
}

/** Whether a typed answer is the missing word. Capitals don't matter; ä and a do. */
export function isCorrect(answer: string, word: string): boolean {
  return normalizeWord(answer.trim()) === normalizeWord(word);
}

/**
 * The English shown in place of a word: the first meaning only ("he, she" becomes "he"), without explanations in
 * brackets, and with a capital when the Finnish word has one.
 */
export function shortEnglish(translation: string, word: string): string {
  const plain = translation.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim() || translation;
  const first = plain.split(/[,;/]/)[0].trim() || plain;
  const capital = word[0] !== word[0].toLocaleLowerCase('fi');
  return capital && first ? first[0].toLocaleUpperCase('en') + first.slice(1) : first;
}

/** A word can be asked when it has a translation that isn't simply the same word, like a name. */
export function isQuestion(word: string, translation: string | undefined): boolean {
  if (!translation) return false;
  return normalizeWord(shortEnglish(translation, word)) !== normalizeWord(word);
}
