import { NO_FILTERS } from '../lib/filters';
import type { Filters } from '../lib/filters';
import { TOPICS } from '../lib/topics';
import type { Topic } from '../lib/topics';
import { Select } from './Select';

const TOPIC_OPTIONS: { value: Filters['topic']; label: string }[] = [
  { value: 'all', label: 'All topics' },
  ...(Object.keys(TOPICS) as Topic[]).map((t) => ({ value: t, label: TOPICS[t] })),
];
const STATUS_OPTIONS: { value: Filters['status']; label: string }[] = [
  { value: 'all', label: 'Read and unread' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

/** Search box, topic and read / unread choice above the list of texts. */
export function LibraryFilters({ filters, onChange }: Props) {
  const active = filters.query !== '' || filters.topic !== 'all' || filters.status !== 'all';
  return (
    <div className="filters" role="search">
      <div className="search">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="m16 16 4.500 4.500M18 10.500a7.500 7.500 0 1 1-15 0 7.500 7.500 0 0 1 15 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Search by title or topic"
          aria-label="Search texts by title or topic"
        />
      </div>
      <Select
        label="Topic"
        className={filters.topic === 'all' ? undefined : 'changed'}
        value={filters.topic}
        onChange={(topic) => onChange({ ...filters, topic })}
        options={TOPIC_OPTIONS}
      />
      <Select
        label="Read or unread"
        className={filters.status === 'all' ? undefined : 'changed'}
        value={filters.status}
        onChange={(status) => onChange({ ...filters, status })}
        options={STATUS_OPTIONS}
      />
      {active && (
        <button type="button" className="clear-filters" onClick={() => onChange(NO_FILTERS)}>Clear</button>
      )}
    </div>
  );
}
