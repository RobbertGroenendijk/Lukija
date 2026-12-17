import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

interface Props<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  /** The name of the field: its text, or the id of the element that shows it. */
  label?: string;
  labelledBy?: string;
  className?: string;
}

const GAP = 6;
/** Space kept free at the bottom of the screen, where the tabs are. */
const BOTTOM_BAR = 96;
const MAX_HEIGHT = 520;
/** Typing continues the same search within this time. */
const TYPE_AHEAD_MS = 600;

/**
 * A drop-down menu in the style of the app; the browser's own can't be styled.
 * The focus stays on the button. Keys work as in a normal one: arrows, Home,
 * End, Enter, Escape, and typing the start of an option.
 */
export function Select<T extends string>({ value, onChange, options, label, labelledBy, className }: Props<T>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const selected = Math.max(0, options.findIndex((o) => o.value === value));
  const [active, setActive] = useState(selected);

  const show = (index = selected) => {
    setActive(index);
    setOpen(true);
  };
  const choose = (index: number) => {
    setOpen(false);
    if (options[index].value !== value) onChange(options[index].value);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // Below the button, or above it when there is more room; never off the side of the screen.
  useLayoutEffect(() => {
    const menu = list.current;
    if (!open || !menu || !root.current) return;
    const box = root.current.getBoundingClientRect();
    const below = window.innerHeight - BOTTOM_BAR - box.bottom - GAP;
    const above = box.top - GAP - 8;
    const up = below < Math.min(menu.scrollHeight, MAX_HEIGHT) && above > below;
    menu.style.maxHeight = `${Math.max(140, Math.min(MAX_HEIGHT, up ? above : below))}px`;
    menu.style[up ? 'bottom' : 'top'] = `calc(100% + ${GAP}px)`;
    const overflows = box.left + menu.offsetWidth > document.documentElement.clientWidth - 8;
    menu.style[overflows ? 'right' : 'left'] = '0';
  }, [open]);

  // Scrolls only the menu, not the page.
  useLayoutEffect(() => {
    const menu = list.current;
    const item = menu?.children[active] as HTMLElement | undefined;
    if (!open || !menu || !item) return;
    if (item.offsetTop < menu.scrollTop) menu.scrollTop = item.offsetTop - 6;
    else if (item.offsetTop + item.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = item.offsetTop + item.offsetHeight - menu.clientHeight + 6;
    }
  }, [open, active]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const last = options.length - 1;
    const searching = typed.current.text !== '' && Date.now() - typed.current.at < TYPE_AHEAD_MS;
    if (e.key === 'ArrowDown') open ? setActive(Math.min(last, active + 1)) : show();
    else if (e.key === 'ArrowUp') open ? setActive(Math.max(0, active - 1)) : show();
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(last);
    else if (e.key === 'Enter' || (e.key === ' ' && !searching)) open ? choose(active) : show();
    else if (e.key === 'Escape' && open) setOpen(false);
    else if (e.key.length === 1) {
      const text = (searching ? typed.current.text : '') + e.key.toLowerCase();
      typed.current = { text, at: Date.now() };
      const match = options.findIndex((o) => o.label.toLowerCase().startsWith(text));
      if (match >= 0) show(match);
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={className ? `select ${className}` : 'select'}>
      <button
        ref={button}
        type="button"
        id={`${id}-button`}
        className="select-button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={label}
        aria-labelledby={labelledBy}
        onClick={() => {
          button.current?.focus(); // Safari doesn't focus a button that is tapped
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span className="select-value">{options[selected].label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          className="select-menu"
          role="listbox"
          aria-label={label}
          aria-labelledby={labelledBy}
          onMouseDown={(e) => e.preventDefault()} // keeps the focus on the button
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === selected}
              className={i === active ? 'select-option active' : 'select-option'}
              onMouseMove={() => i !== active && setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
              {i === selected && (
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
