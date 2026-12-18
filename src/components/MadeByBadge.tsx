import type { Maker, TextMeta } from '../types';

const FACES: Record<Maker, JSX.Element> = {
  // A robot: square head with an antenna, ears, round eyes and a straight mouth.
  ai: (
    <>
      <path d="M12 3.8v2.4" />
      <circle cx="12" cy="3.2" r="1.1" fill="currentColor" stroke="none" />
      <rect x="5" y="6.6" width="14" height="12" rx="3.2" />
      <path d="M3.2 11.3v3.4M20.8 11.3v3.4M9.6 15.6h4.8" />
      <circle cx="9.3" cy="11.6" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="11.6" r="1.35" fill="currentColor" stroke="none" />
    </>
  ),
  // A person: round face with a fringe, eyes and a smile.
  human: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M5.4 8.9c2.6.4 5.4-.4 7.4-2.6 1.4 1.6 3.4 2.6 5.8 2.7" />
      <path d="M9 15.2c1.7 1.5 4.3 1.5 6 0" />
      <circle cx="9.2" cy="11.8" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="11.8" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
};

const WHO: Record<Maker, string> = { ai: 'AI', human: 'a person' };

/** In words, e.g. "Written and translated by AI" or "Written by AI, translated by a person". */
export function madeByText({ text, translations }: TextMeta['madeBy']) {
  return text === translations
    ? `Written and translated by ${WHO[text]}`
    : `Written by ${WHO[text]}, translated by ${WHO[translations]}`;
}

function Face({ maker }: { maker: Maker }) {
  return (
    <span className={`made-by-face made-by-${maker}`}>
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {FACES[maker]}
      </svg>
    </span>
  );
}

/**
 * Whether a text was made by AI or by a person: one face when text and translations were made the same way,
 * otherwise two (the text's first, then the translations').
 */
export function MadeByBadge({ text }: { text: TextMeta }) {
  const { madeBy } = text;
  const description = madeByText(madeBy);
  return (
    <span className="made-by" title={description} role="img" aria-label={description}>
      <Face maker={madeBy.text} />
      {madeBy.translations !== madeBy.text && <Face maker={madeBy.translations} />}
    </span>
  );
}
