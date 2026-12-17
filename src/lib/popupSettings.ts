import { useStoredState } from './useStoredState';

/** Parts of the translation popup that can be switched on and off. The translation itself always shows. */
export interface PopupParts {
  word: boolean;
  written: boolean;
  lemma: boolean;
  note: boolean;
  source: boolean;
}

const DEFAULT_PARTS: PopupParts = { word: true, written: true, lemma: true, note: true, source: false };

export const POPUP_PART_INFO: Record<keyof PopupParts, { label: string; description: string }> = {
  word: { label: 'Finnish word', description: 'The word you are pointing at, above its translation' },
  lemma: { label: 'Base form', description: 'The form you find in a dictionary, such as "olla" for "olen"' },
  written: { label: 'Written form', description: 'For spoken Finnish: how the word is written in standard Finnish' },
  note: { label: 'Grammar note', description: 'A short explanation of the form or how the word is used' },
  source: { label: 'Translation source', description: 'Where it comes from: built-in glossary, your own translation, Wiktionary or machine translation' },
};

export function usePopupParts(): [PopupParts, (parts: PopupParts) => void] {
  const [stored, setStored] = useStoredState<Partial<PopupParts>>('lukija.popupParts', {});
  // Parts added in a later version of the app get their default.
  return [{ ...DEFAULT_PARTS, ...stored }, setStored];
}
