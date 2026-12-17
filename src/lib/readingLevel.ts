import { categoryOf } from '../types';
import type { Category, ReadingText } from '../types';
import { spokenText } from './tokenize';

/**
 * Reading levels on the CEFR scale (Common European Framework of Reference
 * for Languages), the scale used by Finnish courses and the national Finnish
 * language test. Each CEFR level belongs to one of three broad groups, which
 * are shown as the Beginner / Intermediate / Advanced badges.
 */
export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Cefr = (typeof CEFR_LEVELS)[number];

export type LevelGroup = 'Beginner' | 'Intermediate' | 'Advanced';

export const CEFR_INFO: Record<Cefr, { name: string; group: LevelGroup; description: string }> = {
  A1: {
    name: 'Starter',
    group: 'Beginner',
    description: 'Very short, simple sentences about everyday things, using the most common words.',
  },
  A2: {
    name: 'Elementary',
    group: 'Beginner',
    description: 'Short texts on familiar topics, such as simple stories, messages and descriptions.',
  },
  B1: {
    name: 'Intermediate',
    group: 'Intermediate',
    description: 'Longer texts on familiar topics with linked sentences, for example blogs and easy news.',
  },
  B2: {
    name: 'Upper intermediate',
    group: 'Intermediate',
    description: 'Most news articles and modern fiction, including texts with opinions and arguments.',
  },
  C1: {
    name: 'Advanced',
    group: 'Advanced',
    description: 'Long, complex texts such as reports, essays and literature with implicit meaning.',
  },
  C2: {
    name: 'Proficient',
    group: 'Advanced',
    description: 'Virtually any text, including academic, legal and literary writing.',
  },
};

export const cefrRank = (cefr: Cefr) => CEFR_LEVELS.indexOf(cefr);

/**
 * Rough CEFR estimate from two things that make Finnish hard to read:
 *  - sentence length (longer sentences have more subordinate clauses), and
 *  - word length (long words mean more case endings, suffixes and compounds).
 * Each is mapped onto a 0–5 scale (A1–C2) and the two are combined. Calibrated
 * on a handful of graded texts, so it is a guide, not a precise measurement.
 *
 * Spoken turns are much shorter than written sentences at the same level
 * (about 2.5 words at A1, against about 5 in a story), and their word length
 * says less, so conversations have their own baseline and weighting.
 */
const CALIBRATION: Record<Category, { baseWords: number; wordsPerLevel: number; sentenceWeight: number }> = {
  story: { baseWords: 4, wordsPerLevel: 3, sentenceWeight: 0.5 },
  conversation: { baseWords: 2.5, wordsPerLevel: 0.8, sentenceWeight: 0.7 },
};

export function estimateCefr(rawBody: string, category: Category = 'story'): Cefr {
  // Speaker names ("Anna:") are not part of what is read.
  const body = spokenText(rawBody, category);
  const words = body.match(/[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*/gu) ?? [];
  if (!words.length) return 'A1';
  const sentences = Math.max(1, body.split(/[.!?…]+|\n+/).filter((s) => /\p{L}/u.test(s)).length);

  const wordsPerSentence = words.length / sentences;
  const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length;

  const clamp = (n: number) => Math.min(5, Math.max(0, n));
  const { baseWords, wordsPerLevel, sentenceWeight } = CALIBRATION[category];
  const sentenceScore = clamp((wordsPerSentence - baseWords) / wordsPerLevel);
  const wordScore = clamp(avgWordLength - 4.5); // ~4.5 letters → A1, ~9.5 → C2
  const score = sentenceWeight * sentenceScore + (1 - sentenceWeight) * wordScore;

  return CEFR_LEVELS[Math.min(5, Math.floor(score + 0.3))];
}

/** The text's level: set by hand (samples, or chosen by the user), otherwise estimated. */
export function textLevel(text: ReadingText): { cefr: Cefr; estimated: boolean } {
  return text.cefr ? { cefr: text.cefr, estimated: false } : { cefr: estimateCefr(text.body, categoryOf(text)), estimated: true };
}
