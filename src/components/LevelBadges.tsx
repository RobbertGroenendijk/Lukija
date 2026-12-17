import type { TextMeta } from '../types';
import { CEFR_INFO } from '../lib/readingLevel';

/** CEFR badge (e.g. "B1") plus its broad group (e.g. "Intermediate"). */
export function LevelBadges({ text }: { text: TextMeta }) {
  const { cefr, estimated } = text;
  const info = CEFR_INFO[cefr];
  return (
    <>
      <span
        className={`badge badge-cefr badge-${info.group.toLowerCase()}`}
        title={
          estimated
            ? `Estimated level ${cefr} (${info.name}), based on sentence and word length`
            : `Level ${cefr} (${info.name})`
        }
      >
        {estimated ? `≈ ${cefr}` : cefr}
      </span>
      <span className={`badge badge-${info.group.toLowerCase()}`}>{info.group}</span>
    </>
  );
}
