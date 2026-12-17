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
}

/** A labelled switch between a few options, shown as connected buttons. */
export function SegmentedToggle<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="segmented-field" role="group" aria-label={label}>
      <span className="segmented-label">{label}</span>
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
