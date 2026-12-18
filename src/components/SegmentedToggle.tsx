export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  title?: string;
  /** Greyed out: cannot be chosen at the moment. */
  disabled?: boolean;
}

interface Props<T extends string> {
  label: string;
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Smaller, without the visible label (it stays the group's name), e.g. in a row of badges. */
  compact?: boolean;
}

/** A labelled switch between a few options, shown as connected buttons. */
export function SegmentedToggle<T extends string>({ label, options, value, onChange, compact }: Props<T>) {
  return (
    <div className={compact ? 'segmented-field compact' : 'segmented-field'} role="group" aria-label={label}>
      {!compact && <span className="segmented-label">{label}</span>}
      <div className="segmented">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={o.value === value ? 'segmented-option active' : 'segmented-option'}
            aria-pressed={o.value === value}
            title={o.title}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
