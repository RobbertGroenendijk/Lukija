import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BASE_LANGUAGE } from '../config/languages';
import { countTranslated, wordCells } from '../lib/ownTranslations';
import type { WordCell } from '../lib/ownTranslations';
import { normalizeWord, tokenize } from '../lib/tokenize';
import { categoryOf } from '../types';
import type { GlossEntry, Glossary, ReadingText } from '../types';
import { BackBar } from './BackBar';

/** What the reader typed for one word, exactly as typed. */
type Draft = Pick<GlossEntry, 'translation' | 'lemma' | 'note'>;
type Field = keyof Draft;
const EMPTY: Draft = { translation: '' };

interface CellProps {
  cell: WordCell;
  value: Draft;
  /** Also show the fields for the base form and a note. */
  extras: boolean;
  onChange: (word: string, field: Field, value: string) => void;
}

/** Memoised: typing in one word should not redraw a long text. */
const Cell = memo(function Cell({ cell, value, extras, onChange }: CellProps) {
  const field = (name: Field, label: string, placeholder?: string) => (
    <input
      lang={name === 'lemma' ? 'fi' : BASE_LANGUAGE}
      className={name === 'translation' ? undefined : 'gloss-extra'}
      data-field={name}
      value={value[name] ?? ''}
      placeholder={placeholder}
      // Grows with what is typed; the other fields of the word stretch to the widest.
      style={{ width: `${Math.min(Math.max(cell.word.length, (value[name] ?? '').length, placeholder ? 9 : 5) + 3, 32)}ch` }}
      onChange={(e) => onChange(cell.word, name, e.target.value)}
      aria-label={`${label} of "${cell.word}"`}
      autoComplete="off"
      autoCapitalize="none"
      enterKeyHint="next"
    />
  );
  return (
    <div className={value.translation.trim() ? 'gloss-cell done' : 'gloss-cell'}>
      <label>
        <span className="gloss-word" lang="fi">{cell.before}<b>{cell.word}</b>{cell.after}</span>
        {field('translation', 'Translation')}
      </label>
      {extras && (
        <>
          {field('lemma', 'Base form', 'Base form')}
          {field('note', 'Note', 'Note')}
        </>
      )}
    </div>
  );
});

const EXTRAS_KEY = 'lukija.glossExtras';

interface Props {
  text: ReadingText;
  /** Called on every change, so nothing typed is lost. */
  onSave: (glossary: Glossary) => void;
}

/** The text laid out word by word, with a field under each word for the user's own translation. */
export function WordTranslations({ text, onSave }: Props) {
  const category = categoryOf(text);
  const blocks = useMemo(
    () => tokenize(text.body, category).map((b) => ({ speaker: b.speaker?.name, cells: wordCells(b.tokens), tokens: b.tokens })),
    [text.body, category],
  );
  // Exactly as typed; what is saved is trimmed and leaves out empty fields.
  const [draft, setDraft] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      Object.entries(text.glossary ?? {}).map(([word, e]) => [word, { translation: e.translation, lemma: e.lemma, note: e.note }]),
    ),
  );
  // Shown when chosen before, and always when this text already has a base form or note.
  const [extras, setExtras] = useState(
    () =>
      localStorage.getItem(EXTRAS_KEY) === 'on' ||
      Object.values(text.glossary ?? {}).some((e) => e.lemma || e.note),
  );
  const showExtras = (on: boolean) => {
    setExtras(on);
    try {
      localStorage.setItem(EXTRAS_KEY, on ? 'on' : 'off');
    } catch {
      /* not saved: fine */
    }
  };
  const { done, total } = countTranslated(text.body, category, text.glossary);

  const save = useRef(onSave);
  save.current = onSave;
  const changed = useRef(false);
  useEffect(() => {
    if (!changed.current) return;
    const glossary: Glossary = {};
    for (const [word, value] of Object.entries(draft)) {
      const entry: GlossEntry = { translation: value.translation.trim() };
      const lemma = value.lemma?.trim();
      const note = value.note?.trim();
      if (lemma) entry.lemma = lemma;
      if (note) entry.note = note;
      if (entry.translation || lemma || note) glossary[word] = entry;
    }
    save.current(glossary);
  }, [draft]);

  const onChange = useCallback((word: string, field: Field, value: string) => {
    changed.current = true;
    const key = normalizeWord(word);
    setDraft((d) => ({ ...d, [key]: { ...(d[key] ?? EMPTY), [field]: value } }));
  }, []);

  /** Enter goes to the next word without a translation, also from a base form or note. */
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    const inputs = [...e.currentTarget.querySelectorAll<HTMLInputElement>('input[data-field="translation"]')];
    const cell = e.target.closest('.gloss-cell');
    const current = inputs.findIndex((i) => i.closest('.gloss-cell') === cell);
    const next = inputs.slice(current + 1).find((i) => !i.value.trim());
    if (next) next.focus();
    else e.target.blur();
  };

  const readHref = `#/read/${encodeURIComponent(text.id)}`;
  return (
    <main className="page sheet">
      <BackBar href={readHref} title="Your translations" />
      <h1 lang="fi">{text.title}</h1>
      <p className="muted">
        Type a translation under each word. A word that appears more than once is filled in everywhere. Words you leave
        empty are looked up online when you read. Press Enter to go to the next empty word.
      </p>
      <label className="switch-row gloss-extras-switch">
        <span>
          <span className="switch-label">Base form and note</span>
          <span className="field-help">Add a word's dictionary form or a note of your own, shown in the popup</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          className="switch"
          checked={extras}
          onChange={(e) => showExtras(e.target.checked)}
        />
      </label>
      <p className="gloss-progress" role="status">
        {done} of {total} words translated{done > 0 && ' · Saved'}
      </p>
      <div className="gloss-text" onKeyDown={onKeyDown}>
        {blocks.map((block, b) => (
          <div key={b} className="gloss-block">
            {block.speaker && <div className="gloss-speaker" lang="fi">{block.speaker}</div>}
            {block.cells.map((cell) => (
              <Cell
                key={cell.index}
                cell={cell}
                value={draft[normalizeWord(cell.word)] ?? EMPTY}
                extras={extras}
                onChange={onChange}
              />
            ))}
            {!block.cells.length && <span lang="fi">{block.tokens.map((t) => t.text).join('')}</span>}
          </div>
        ))}
      </div>
      <div className="form-actions">
        <a className="button primary" href={readHref}>Done, start reading</a>
      </div>
    </main>
  );
}
