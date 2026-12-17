import { useState } from 'react';
import { CATEGORIES } from '../types';
import type { Category, TextMeta } from '../types';
import { NO_FILTERS, byCefr, filterTexts } from '../lib/filters';
import type { Filters } from '../lib/filters';
import { byLevel } from '../lib/library';
import { CEFR_INFO, CEFR_LEVELS, cefrRank } from '../lib/readingLevel';
import type { Cefr } from '../lib/readingLevel';
import { useStoredState } from '../lib/useStoredState';
import { Cover } from './Cover';
import { EditLink } from './EditLink';
import { LevelBadges } from './LevelBadges';
import { LibraryFilters } from './LibraryFilters';
import { OfflineButton } from './OfflineButton';

interface Props {
  category: CategoryFilter;
  samples: TextMeta[];
  custom: TextMeta[];
  filters: Filters;
  onFilters: (filters: Filters) => void;
  /** Ids of the texts marked as read, the most recent one last. */
  readIds: string[];
  isRead: (id: string) => boolean;
  onDelete: (id: string) => void;
}

type Filter = Cefr | 'all';
type CategoryFilter = Category | 'all';

function TextCard({ text, featured, read, onDelete }: { text: TextMeta; featured?: boolean; read?: boolean; onDelete?: () => void }) {
  return (
    <li className={featured ? 'card-row featured' : 'card-row'}>
      <a className="card" href={`#/read/${encodeURIComponent(text.id)}`}>
        <span className="card-cover"><Cover text={text} /></span>
        <span className="card-body">
          <span className="card-category">
            {CATEGORIES[text.category].label}
            {text.custom && ' · Your text'}
            {read && (
              <span className="card-read">
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Read
              </span>
            )}
          </span>
          <span className="card-title" lang={text.language}>{text.title}</span>
          {text.subtitle && <span className="card-subtitle">{text.subtitle}</span>}
          <span className="card-meta">
            <span>{text.words} words</span>
            <span className="card-level"><LevelBadges text={text} /></span>
          </span>
        </span>
      </a>
      {!text.custom && <OfflineButton id={text.id} title={text.title} compact />}
      {onDelete && (
        <div className="card-actions">
          <EditLink id={text.id} title={text.title} />
          <button
            className="icon-button card-delete"
            aria-label={`Delete "${text.title}"`}
            title="Delete"
            onClick={() => {
              if (confirm(`Delete "${text.title}"?`)) onDelete();
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M4 7h16M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.300 11v5M13.700 11v5"
                fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}
    </li>
  );
}

function TextList({ texts, isRead, onDelete }: { texts: TextMeta[]; isRead: (id: string) => boolean; onDelete?: (id: string) => void }) {
  return (
    <ul className="cards">
      {[...texts].sort(byLevel).map((t) => (
        <TextCard key={t.id} text={t} read={isRead(t.id)} onDelete={onDelete && (() => onDelete(t.id))} />
      ))}
    </ul>
  );
}

/** What to read next: unread, at the level of the text read last or else above it, or else any. */
function suggest(samples: TextMeta[], readIds: string[], isRead: (id: string) => boolean): TextMeta | undefined {
  const last = samples.find((t) => t.id === readIds[readIds.length - 1]);
  const unread = samples.filter((t) => !isRead(t.id)).sort(byLevel);
  return unread.find((t) => !last || cefrRank(t.cefr) >= cefrRank(last.cefr)) ?? unread[0];
}

function LevelFilter({
  texts,
  filter,
  onChange,
  guideOpen,
  onToggleGuide,
}: {
  texts: TextMeta[];
  filter: Filter;
  onChange: (f: Filter) => void;
  guideOpen: boolean;
  onToggleGuide: () => void;
}) {
  const counts = new Map<Cefr, number>();
  for (const t of texts) counts.set(t.cefr, (counts.get(t.cefr) ?? 0) + 1);

  return (
    <>
    <div className="level-filter" role="group" aria-label="Filter texts by reading level">
      <button className={filter === 'all' ? 'chip active' : 'chip'} aria-pressed={filter === 'all'} onClick={() => onChange('all')}>
        All levels
      </button>
      {CEFR_LEVELS.map((level) => {
        const count = counts.get(level) ?? 0;
        return (
          <button
            key={level}
            className={filter === level ? 'chip active' : 'chip'}
            aria-pressed={filter === level}
            disabled={count === 0 && filter !== level}
            title={`${level} – ${CEFR_INFO[level].name}: ${count} text${count === 1 ? '' : 's'}`}
            onClick={() => onChange(level)}
          >
            {level}
            <span className="chip-count">{count}</span>
          </button>
        );
      })}
    </div>
      <button
        className="guide-toggle"
        aria-expanded={guideOpen}
        aria-controls="level-guide"
        onClick={onToggleGuide}
      >
        <span className="guide-toggle-icon" aria-hidden="true">
          {guideOpen ? '▾' : '▸'}
        </span>
        What do the levels mean?
      </button>
    </>
  );
}

function LevelGuide() {
  return (
    <div id="level-guide" className="level-guide">
      <p>
        Texts are ranked on the <strong>CEFR scale</strong> (Common European Framework of Reference for Languages),
        from A1 (easiest) to C2 (hardest). It is the scale used by Finnish language courses and the official Finnish
        language test, so it tells you which level you are reading at. Find a level where you understand most of the
        text without help, then move up.
      </p>
      <dl>
        {CEFR_LEVELS.map((level) => (
          <div key={level} className="level-guide-row">
            <dt>
              <span className={`badge badge-cefr badge-${CEFR_INFO[level].group.toLowerCase()}`}>{level}</span>
              <span className="level-guide-name">{CEFR_INFO[level].name}</span>
              <span className="level-guide-group">{CEFR_INFO[level].group}</span>
            </dt>
            <dd>{CEFR_INFO[level].description}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">
        The sample texts have hand-checked levels. For your own texts the level is <strong>estimated</strong> (shown as
        "≈ B1") from sentence length and word length, unless you choose one yourself when adding the text.
      </p>
    </div>
  );
}

const INTRO: Record<CategoryFilter, { greeting?: string; title: string }> = {
  all: { title: 'Learn Finnish by reading' },
  story: { greeting: 'Tarinat', title: CATEGORIES.story.plural },
  conversation: { greeting: 'Keskustelut', title: CATEGORIES.conversation.plural },
};

export function Library({ category, samples, custom, filters, onFilters, readIds, isRead, onDelete }: Props) {
  const [filter, setFilter] = useStoredState<Filter>('lukija.levelFilter', 'all');
  const [guideOpen, setGuideOpen] = useState(false);

  const customMatches = filterTexts(custom, category, filters, isRead);
  const sampleMatches = filterTexts(samples, category, filters, isRead);
  const customShown = byCefr(customMatches, filter);
  const samplesShown = byCefr(sampleMatches, filter);

  const unfiltered = filter === 'all' && filters.query.trim() === '' && filters.topic === 'all' && filters.status === 'all';
  // The unfiltered home page opens with a large card for the text to read next.
  const featured = category === 'all' && unfiltered ? suggest(samples, readIds, isRead) : undefined;
  const all = filterTexts([...custom, ...samples], category, NO_FILTERS, isRead);
  const readCount = all.filter((t) => isRead(t.id)).length;

  return (
    <main className="page">
      <section className="intro">
        {INTRO[category].greeting && <p className="intro-greeting" lang="fi">{INTRO[category].greeting}</p>}
        <h1>{INTRO[category].title}</h1>
        {category === 'all' && (
          <p>
            Pick a text and start reading. <strong>Hover</strong> over a word with your mouse, or{' '}
            <strong>press and hold</strong> it with your finger, to see what it means in English.
          </p>
        )}
      </section>

      <LibraryFilters filters={filters} onChange={onFilters} />
      <LevelFilter
        texts={[...customMatches, ...sampleMatches]}
        filter={filter}
        onChange={setFilter}
        guideOpen={guideOpen}
        onToggleGuide={() => setGuideOpen((open) => !open)}
      />
      {guideOpen && <LevelGuide />}

      {featured && (
        <>
          <div className="section-head">
            <h2>{readIds.length ? 'Read next' : 'Start here'}</h2>
          </div>
          <ul className="cards cards-featured">
            <TextCard text={featured} featured />
          </ul>
        </>
      )}

      {customShown.length > 0 && (
        <>
          <div className="section-head">
            <h2>Your texts</h2>
            <a href="#/add">Add text</a>
          </div>
          <TextList texts={customShown} isRead={isRead} onDelete={onDelete} />
        </>
      )}

      {samplesShown.length > 0 && (
        <>
          <div className="section-head">
            <h2>Sample texts</h2>
            {readCount > 0 && <span className="muted">{readCount} of {all.length} read</span>}
          </div>
          <TextList texts={samplesShown.filter((t) => t !== featured)} isRead={isRead} />
        </>
      )}

      {!customShown.length && !samplesShown.length && (
        <div className="no-results" role="status">
          <p>No texts match your search and filters.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              onFilters(NO_FILTERS);
              setFilter('all');
            }}
          >
            Show all texts
          </button>
        </div>
      )}
    </main>
  );
}
