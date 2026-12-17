import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BASE_LANGUAGE } from '../config/languages';
import { countTranslated, wordCells } from '../lib/ownTranslations';
import type { WordCell } from '../lib/ownTranslations';
import { normalizeWord, tokenize } from '../lib/tokenize';
import { categoryOf } from '../types';
import type { Glossary, ReadingText } from '../types';
import { BackBar } from './BackBar';

interface CellProps {
  cell: WordCell;
  value: string;
  onChange: (word: string, translation: string) => void;
}

/** Memoised: typing in one word should not redraw a long text. */
const Cell = memo(function Cell({ cell, value, onChange }: CellProps) {
  return (
    <label className={value.trim() ? 'gloss-cell done' : 'gloss-cell'}>
      <span className="gloss-word" lang="fi">{cell.before}<b>{cell.word}</b>{cell.after}</span>
      <input
        lang={BASE_LANGUAGE}
        value={value}
        style={{ width: `${Math.min(Math.max(cell.word.length, value.length, 5) + 3, 32)}ch` }}
        onChange={(e) => onChange(cell.word, e.target.value)}
        aria-label={`Translation of "${cell.word}"`}
        autoComplete="off"
        autoCapitalize="none"
        enterKeyHint="next"
      />
    </label>
  );
});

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
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(text.glossary ?? {}).map(([word, entry]) => [word, entry.translation])),
  );
  const { done, total } = countTranslated(text.body, category, text.glossary);

  const save = useRef(onSave);
  save.current = onSave;
  const changed = useRef(false);
  useEffect(() => {
    if (!changed.current) return;
    const glossary: Glossary = {};
    for (const [word, value] of Object.entries(draft)) if (value.trim()) glossary[word] = { translation: value.trim() };
    save.current(glossary);
  }, [draft]);

  const onChange = useCallback((word: string, translation: string) => {
    changed.current = true;
    setDraft((d) => ({ ...d, [normalizeWord(word)]: translation }));
  }, []);

  /** Enter goes to the next word without a translation. */
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    const inputs = [...e.currentTarget.querySelectorAll('input')];
    const next = inputs.slice(inputs.indexOf(e.target) + 1).find((i) => !i.value.trim());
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
      <p className="gloss-progress" role="status">
        {done} of {total} words translated{done > 0 && ' · Saved'}
      </p>
      <div className="gloss-text" onKeyDown={onKeyDown}>
        {blocks.map((block, b) => (
          <div key={b} className="gloss-block">
            {block.speaker && <div className="gloss-speaker" lang="fi">{block.speaker}</div>}
            {block.cells.map((cell) => (
              <Cell key={cell.index} cell={cell} value={draft[normalizeWord(cell.word)] ?? ''} onChange={onChange} />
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
