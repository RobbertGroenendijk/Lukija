import type { LanguageCode } from './config/languages';
import type { Cefr } from './lib/readingLevel';
import type { Topic } from './lib/topics';

/** A curated translation of one word form, as it appears in a text. */
export interface GlossEntry {
  translation: string;
  /** Dictionary (base) form, e.g. "talo" for "talossa". */
  lemma?: string;
  /** For spoken-language forms: the equivalent in the written version of the text. */
  written?: string;
  /** Grammar note or usage hint. */
  note?: string;
}

/** Keyed by the lower-cased word form. */
export type Glossary = Record<string, GlossEntry>;

export type Category = 'story' | 'conversation';

export const CATEGORIES: Record<Category, { label: string; plural: string; description: string }> = {
  story: { label: 'Story', plural: 'Stories', description: 'Short stories and other prose' },
  conversation: { label: 'Conversation', plural: 'Conversations', description: 'Everyday dialogues between people' },
};

/** Texts saved before categories existed have none: they are stories. */
export const categoryOf = (text: { category?: Category }): Category => text.category ?? 'story';

/** The two varieties of Finnish a conversation can be shown in. */
export type Register = 'written' | 'spoken';

/** A conversation rewritten in spoken Finnish (puhekieli). */
export interface SpokenVersion {
  body: string;
  /** Added on top of the written text's glossary. */
  glossary: Glossary;
}

/** What is in a text: for the sample texts, this is loaded when the text is opened. */
export interface TextContent {
  /** For conversations: one line per turn, written as "Name: what they say". */
  body: string;
  /** For texts the user added: their own translations, which may cover only some of the words. */
  glossary?: Glossary;
  /** Spoken-language version of a conversation, if there is one. */
  spoken?: SpokenVersion;
}

/** What the library needs to know about a text. */
export interface TextMeta {
  id: string;
  title: string;
  /** Title in the base language. */
  subtitle?: string;
  /** CEFR reading level (A1–C2). */
  cefr: Cefr;
  /** True if the level was estimated from the text. */
  estimated?: boolean;
  language: LanguageCode;
  category: Category;
  topics: Topic[];
  /** Name of the illustration in Cover.tsx. Without one, it follows from the topic. */
  cover?: string;
  /** Number of words. */
  words: number;
  /** True for texts the user added themselves. */
  custom?: boolean;
}

/** A text the user added, as it is stored on the device. */
export interface ReadingText extends TextContent {
  id: string;
  title: string;
  subtitle?: string;
  /** When missing, the level is estimated from the text. */
  cefr?: Cefr;
  language: LanguageCode;
  category?: Category;
  custom?: boolean;
}

export interface LookupResult {
  word: string;
  translation: string;
  lemma?: string;
  written?: string;
  note?: string;
  source: 'glossary' | 'own' | 'wiktionary' | 'machine';
}
