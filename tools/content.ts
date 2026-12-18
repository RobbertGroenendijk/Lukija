import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Category, GlossEntry, Glossary, Maker, TextContent, TextMeta } from '../src/types';
import { CATEGORIES } from '../src/types';
import { CEFR_LEVELS } from '../src/lib/readingLevel';
import type { Cefr } from '../src/lib/readingLevel';
import { parseGlossary, parseTextFile } from '../src/lib/textFormat';
import { TOPICS } from '../src/lib/topics';
import type { Topic } from '../src/lib/topics';
import { normalizeWord, tokenize, wordsOf } from '../src/lib/tokenize';

export interface LibraryContent {
  index: TextMeta[];
  texts: Map<string, TextContent>;
  /** Must be fixed: a word without a translation, an unknown level, … */
  errors: string[];
  /** Worth tidying up: unused words, and words explained in several places. */
  warnings: string[];
}

const HEADER_FIELDS = ['title', 'subtitle', 'level', 'type', 'topics', 'cover', 'written by', 'translated by'];
const MAKERS: Maker[] = ['ai', 'human'];

const sameEntry = (a: GlossEntry, b: GlossEntry) =>
  a.translation === b.translation && a.lemma === b.lemma && a.note === b.note && a.written === b.written;

/**
 * Reads and checks everything in content/. Each text comes out with just the
 * glossary entries it needs. Where a word is explained in several places, the
 * most specific one counts:
 *
 *   written text:  the text's "words", then dictionary.txt
 *   spoken text:   "spoken words", then dictionary-spoken.txt, then as for the written text
 */
export function readContent(dir: string): LibraryContent {
  const read = (...path: string[]) => readFileSync(join(dir, ...path), 'utf8');
  const errors: string[] = [];
  const warnings: string[] = [];
  const index: TextMeta[] = [];
  const texts = new Map<string, TextContent>();

  const dictionary = parseGlossary(read('dictionary.txt'), 'dictionary.txt');
  const spokenDictionary = parseGlossary(read('dictionary-spoken.txt'), 'dictionary-spoken.txt');
  const explainedIn = new Map<string, { entry: GlossEntry; files: string[] }[]>();

  for (const file of readdirSync(join(dir, 'texts')).filter((f) => f.endsWith('.txt')).sort()) {
    const id = file.replace(/\.txt$/, '');
    const problem = (message: string) => errors.push(`${file}: ${message}`);
    let parsed;
    try {
      parsed = parseTextFile(read('texts', file), file);
    } catch (e) {
      errors.push((e as Error).message);
      continue;
    }
    const { header, body, spoken, words, spokenWords } = parsed;

    for (const field of Object.keys(header)) if (!HEADER_FIELDS.includes(field)) problem(`unknown field "${field}"`);
    if (!header.title) problem('the title is missing');
    if (!CEFR_LEVELS.includes(header.level as Cefr)) problem(`level must be one of ${CEFR_LEVELS.join(', ')}`);
    if (!(header.type in CATEGORIES)) problem(`type must be one of ${Object.keys(CATEGORIES).join(', ')}`);
    for (const field of ['written by', 'translated by'])
      if (!MAKERS.includes(header[field] as Maker)) problem(`"${field}" must be ${MAKERS.join(' or ')}`);
    const topics = (header.topics ?? '').split(',').map((t) => t.trim()).filter(Boolean);
    if (!topics.length) problem('at least one topic is needed');
    for (const t of topics) if (!(t in TOPICS)) problem(`unknown topic "${t}" (choose from ${Object.keys(TOPICS).join(', ')})`);

    const category = header.type as Category;
    const blocks = tokenize(body, category);
    const allWords = wordsOf(blocks);
    const glossary: Glossary = {};
    const missing = new Set<string>();
    const used = new Set<string>();

    for (const word of allWords.map(normalizeWord)) {
      const entry = words[word] ?? dictionary[word];
      if (entry) glossary[word] = entry;
      else missing.add(word);
      used.add(word);
    }

    const content: TextContent = { body, glossary };
    if (spoken) {
      const spokenBlocks = tokenize(spoken, category);
      const speakers = (b: typeof blocks) => b.map((block) => block.speaker?.name).join();
      if (speakers(blocks) !== speakers(spokenBlocks)) problem('the written and spoken versions have different turns');
      const spokenGlossary: Glossary = {};
      const usedSpoken = new Set<string>();
      for (const word of wordsOf(spokenBlocks).map(normalizeWord)) {
        const entry = spokenWords[word] ?? spokenDictionary[word] ?? words[word] ?? dictionary[word];
        if (!entry) missing.add(`${word} (spoken)`);
        // The app adds these on top of the written version's glossary.
        else if (entry !== glossary[word]) spokenGlossary[word] = entry;
        used.add(word);
        usedSpoken.add(word);
      }
      for (const word of Object.keys(spokenWords)) {
        if (!usedSpoken.has(word)) warnings.push(`${file}: "${word}" under spoken words is not in the spoken text`);
      }
      content.spoken = { body: spoken, glossary: spokenGlossary };
    }

    if (missing.size) problem(`no translation for: ${[...missing].join(', ')}`);
    for (const word of Object.keys(words)) if (!used.has(word)) warnings.push(`${file}: "${word}" is not in the text`);

    const sources: [Glossary, Glossary, string, string][] = [
      [words, dictionary, '', 'dictionary.txt'],
      [spokenWords, spokenDictionary, 'spoken ', 'dictionary-spoken.txt'],
    ];
    for (const [own, shared, prefix, sharedFile] of sources) {
      for (const [word, entry] of Object.entries(own)) {
        if (shared[word] && sameEntry(shared[word], entry)) {
          // A spoken word may be repeated on purpose, to overrule another entry; the same entry never is.
          warnings.push(`${file}: "${word}" can be removed, because ${sharedFile} says the same`);
        }
        const key = `${prefix}word "${word}"`;
        const seen = explainedIn.get(key) ?? [];
        const same = seen.find((s) => sameEntry(s.entry, entry));
        if (same) same.files.push(file);
        else seen.push({ entry, files: [file] });
        explainedIn.set(key, seen);
      }
    }

    texts.set(id, content);
    index.push({
      id,
      title: header.title,
      ...(header.subtitle && { subtitle: header.subtitle }),
      cefr: header.level as Cefr,
      language: 'fi',
      category,
      topics: topics as Topic[],
      ...(header.cover && { cover: header.cover }),
      madeBy: { text: header['written by'] as Maker, translations: header['translated by'] as Maker },
      words: allWords.length,
    });
  }

  for (const [key, entries] of explainedIn) {
    for (const { files } of entries) {
      if (files.length > 1) warnings.push(`${key} is explained the same way in ${files.join(' and ')}: move it to the dictionary`);
    }
  }
  return { index, texts, errors, warnings };
}
