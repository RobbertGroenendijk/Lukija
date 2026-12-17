import { CATEGORIES } from '../types';
import type { Category, TextMeta } from '../types';
import type { Cefr } from './readingLevel';
import { TOPICS } from './topics';
import type { Topic } from './topics';

export interface Filters {
  query: string;
  topic: Topic | 'all';
  status: 'all' | 'unread' | 'read';
}

export const NO_FILTERS: Filters = { query: '', topic: 'all', status: 'all' };

/** Lower case and without accents, so that "mokilla" finds "Mökillä". */
const simplify = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

const searchable = new WeakMap<TextMeta, string>();
function searchText(text: TextMeta): string {
  let s = searchable.get(text);
  if (s === undefined) {
    const topics = text.topics.map((t) => TOPICS[t]);
    s = simplify([text.title, text.subtitle, ...topics, CATEGORIES[text.category].label, text.cefr].join(' '));
    searchable.set(text, s);
  }
  return s;
}

/** Texts matching everything except the level, which has its own row of buttons with counts. */
export function filterTexts(
  texts: TextMeta[],
  category: Category | 'all',
  { query, topic, status }: Filters,
  isRead: (id: string) => boolean,
): TextMeta[] {
  const terms = simplify(query).split(/\s+/).filter(Boolean);
  return texts.filter(
    (t) =>
      (category === 'all' || t.category === category) &&
      (topic === 'all' || t.topics.includes(topic)) &&
      (status === 'all' || isRead(t.id) === (status === 'read')) &&
      terms.every((term) => searchText(t).includes(term)),
  );
}

export const byCefr = (texts: TextMeta[], level: Cefr | 'all') =>
  level === 'all' ? texts : texts.filter((t) => t.cefr === level);
