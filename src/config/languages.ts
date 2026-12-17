/**
 * Language configuration. The app is built so the reading language and the
 * base (translation) language can be swapped later; for now it is fixed to
 * Finnish -> English.
 */
export type LanguageCode = 'fi' | 'en';

export const LANGUAGES: Record<LanguageCode, { name: string }> = {
  fi: { name: 'Finnish' },
  en: { name: 'English' },
};

export const READING_LANGUAGE: LanguageCode = 'fi';
export const BASE_LANGUAGE: LanguageCode = 'en';
