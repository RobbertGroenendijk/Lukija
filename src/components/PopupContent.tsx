import type { LookupState } from '../lib/useLookup';
import type { PopupParts } from '../lib/popupSettings';
import type { LookupResult } from '../types';
import { BASE_LANGUAGE } from '../config/languages';

const SOURCE_LABELS: Record<LookupResult['source'], string> = {
  glossary: 'Built-in glossary',
  own: 'Your translation',
  wiktionary: 'Wiktionary',
  machine: 'Machine translation',
};

function Result({ result, parts }: { result: LookupResult; parts: PopupParts }) {
  const lemma = parts.lemma && result.lemma?.toLowerCase() !== result.word.toLowerCase() ? result.lemma : undefined;
  const written = parts.written ? result.written : undefined;
  const note = parts.note ? result.note : undefined;

  return (
    <>
      <div className="popup-translation" lang={BASE_LANGUAGE}>{result.translation}</div>
      {(lemma || written || note) && (
        <div className="popup-details">
          {(lemma || written) && (
            <dl className="popup-forms">
              {written && (
                <div>
                  <dt>Written</dt>
                  <dd lang="fi">{written}</dd>
                </div>
              )}
              {lemma && (
                <div>
                  <dt>Base form</dt>
                  <dd lang="fi">{lemma}</dd>
                </div>
              )}
            </dl>
          )}
          {note && <p className="popup-note">{note}</p>}
        </div>
      )}
      {parts.source && <div className="popup-source">{SOURCE_LABELS[result.source]}</div>}
    </>
  );
}

/** What the translation popup says: the meaning first, then the optional details. */
export function PopupContent({ word, state, parts }: { word: string; state: LookupState; parts: PopupParts }) {
  return (
    <>
      {parts.word && <div className="popup-word" lang="fi">{word}</div>}
      {state.status === 'done' && <Result result={state.result} parts={parts} />}
      {(state.status === 'loading' || state.status === 'idle') && <div className="popup-muted">Translating…</div>}
      {state.status === 'notfound' && <div className="popup-muted">No translation found for this word.</div>}
      {state.status === 'error' && (
        <div className="popup-muted">
          Couldn't translate this word ({state.message}). Check your internet connection and try again.
        </div>
      )}
    </>
  );
}
