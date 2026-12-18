import { useState } from 'react';
import type { FormEvent } from 'react';
import type { TextInput } from '../lib/customTexts';
import { CEFR_INFO, CEFR_LEVELS, estimateCefr } from '../lib/readingLevel';
import type { Cefr } from '../lib/readingLevel';
import { CATEGORIES, categoryOf } from '../types';
import type { Category, ReadingText } from '../types';
import { useLeaveGuard } from '../lib/useLeaveGuard';
import { BackBar } from './BackBar';
import { ConfirmDialog } from './ConfirmDialog';
import { Select } from './Select';

interface Props {
  /** The text to edit. Without one, the form adds a new text. */
  text?: ReadingText;
  backHref: string;
  /** translate: continue to the page for the user's own translations. */
  onSave: (input: TextInput, translate: boolean) => void;
}

/** For adding a text, and for editing one that was added before. */
export function TextForm({ text, backHref, onSave }: Props) {
  const [title, setTitle] = useState(text?.title ?? '');
  const [body, setBody] = useState(text?.body ?? '');
  const [category, setCategory] = useState<Category>(text ? categoryOf(text) : 'story');
  const [level, setLevel] = useState<Cefr | 'auto'>(text?.cefr ?? 'auto');
  const estimate = body.trim() ? estimateCefr(body, category) : null;

  const dirty = text
    ? title !== text.title || body !== text.body || category !== categoryOf(text) || level !== (text.cefr ?? 'auto')
    : !!(title.trim() || body.trim());
  const guard = useLeaveGuard(dirty);

  const save = (translate: boolean) => {
    if (!body.trim()) return;
    guard.allowLeave();
    onSave({ title, body, category, cefr: level === 'auto' ? undefined : level }, translate);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(false);
  };

  return (
    <main className="page sheet">
      {text && <BackBar href={backHref} title="Edit text" />}
      <h1>{text ? 'Edit your text' : 'Add your own text'}</h1>
      {!text && (
        <p className="muted">
          Paste a Finnish text to read. You can translate its words yourself. Words you don't translate are looked up
          online in Wiktionary (with machine translation as a fallback), which needs an internet connection and can be
          less precise than in the sample texts.
        </p>
      )}
      <form className="form" onSubmit={submit}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. News article" />
        </label>
        <fieldset className="category-choice">
          <legend>Type of text</legend>
          {(Object.keys(CATEGORIES) as Category[]).map((c) => (
            <label key={c} className={category === c ? 'category-option active' : 'category-option'}>
              <input type="radio" name="category" value={c} checked={category === c} onChange={() => setCategory(c)} />
              <span>
                <strong>{CATEGORIES[c].label}</strong>
                <span className="field-help">{CATEGORIES[c].description}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <label>
          Finnish text
          <textarea
            lang="fi"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={12}
            placeholder={
              category === 'conversation'
                ? 'Anna: Hei! Mitä kuuluu?\nMikko: Hyvää, kiitos. Entä sinulle?'
                : 'Paste your Finnish text here. Leave an empty line between paragraphs.'
            }
            required
          />
          {category === 'conversation' && (
            <span className="field-help">
              Put each line on its own row, starting with the speaker's name and a colon, e.g. "Anna: Hei!". The first
              speaker's lines are shown on the left, the second speaker's on the right.
            </span>
          )}
        </label>
        <div className="form-field">
          <span id="level-label">Reading level</span>
          <Select<Cefr | 'auto'>
            labelledBy="level-label"
            value={level}
            onChange={setLevel}
            options={[
              {
                value: 'auto',
                label: `Estimate automatically${estimate ? ` (≈ ${estimate})` : ''}`,
              },
              ...CEFR_LEVELS.map((l) => ({ value: l, label: `${l} – ${CEFR_INFO[l].name} (${CEFR_INFO[l].group})` })),
            ]}
          />
          <span className="field-help">
            The estimate is based on sentence and word length. If you know the text's level, for example from a
            course book, choose it here.
          </span>
        </div>
        <div className="form-actions">
          <a className="button" href={backHref}>Cancel</a>
          <button className="button" type="button" disabled={!body.trim()} onClick={() => save(true)}>
            {text ? 'Save and edit translations' : 'Save and add translations'}
          </button>
          <button className="button primary" type="submit" disabled={!body.trim()}>
            {text ? 'Save changes' : 'Save and start reading'}
          </button>
        </div>
      </form>
      <ConfirmDialog
        open={guard.asking}
        title="Leave without saving?"
        text="Your changes to this text will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onConfirm={guard.discard}
        onCancel={guard.stay}
      />
    </main>
  );
}
