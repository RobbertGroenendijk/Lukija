import type { Category } from '../types';

export type Token =
  | { kind: 'word'; text: string; index: number }
  | { kind: 'other'; text: string };

/** A paragraph of a story, or one line of a conversation (with its speaker). */
export interface Block {
  speaker?: { name: string; tokens: Token[] };
  tokens: Token[];
}

// A word is a run of letters (incl. å, ä, ö), optionally joined by a hyphen or
// apostrophe, e.g. "EU-maa" or "rock'n'roll".
const WORD_RE = /[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*/gu;

/** "Anna: Hei!" -> speaker "Anna", line "Hei!" */
const SPEAKER_RE = /^([^:\n]{1,40}?):\s+(.+)$/;

/**
 * Splits a text into blocks of word / non-word tokens. Word indexes are global
 * (speaker names included), so every word on the page has a unique index.
 * Stories are split into paragraphs at empty lines; conversations into lines,
 * each written as "Name: what they say".
 */
export function tokenize(body: string, category: Category = 'story'): Block[] {
  let index = 0;
  const toTokens = (text: string): Token[] => {
    const tokens: Token[] = [];
    let last = 0;
    for (const m of text.matchAll(WORD_RE)) {
      const start = m.index ?? 0;
      if (start > last) tokens.push({ kind: 'other', text: text.slice(last, start) });
      tokens.push({ kind: 'word', text: m[0], index: index++ });
      last = start + m[0].length;
    }
    if (last < text.length) tokens.push({ kind: 'other', text: text.slice(last) });
    return tokens;
  };

  const parts = body
    .split(category === 'conversation' ? /\n+/ : /\n\s*\n/)
    .map((p) => p.trim().replace(/\s*\n\s*/g, ' '))
    .filter(Boolean);

  return parts.map((part) => {
    const m = category === 'conversation' ? part.match(SPEAKER_RE) : null;
    if (!m) return { tokens: toTokens(part) };
    const speaker = { name: m[1].trim(), tokens: toTokens(m[1].trim()) };
    return { speaker, tokens: toTokens(m[2]) };
  });
}

/** All words of the text, in order (their position is their index). */
export function wordsOf(blocks: Block[]): string[] {
  return blocks.flatMap((b) =>
    [...(b.speaker?.tokens ?? []), ...b.tokens].flatMap((t) => (t.kind === 'word' ? [t.text] : [])),
  );
}

/** The text without speaker names, e.g. for readability measurements. */
export function spokenText(body: string, category: Category = 'story'): string {
  if (category !== 'conversation') return body;
  return body
    .split('\n')
    .map((line) => line.trim().match(SPEAKER_RE)?.[2] ?? line)
    .join('\n');
}

export function normalizeWord(word: string): string {
  return word.toLocaleLowerCase('fi').replace(/’/g, "'");
}
