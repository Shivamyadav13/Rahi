'use client';

import { useState } from 'react';
import styles from './app.module.css';

interface Option {
  value: string;
  label: string;
}

/** A field that can be typed into to filter, or opened to choose from the whole list. */
export function SearchSelect({
  id,
  value,
  options,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  options: Option[];
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const selected = options.find((o) => o.value === value)?.label ?? '';
  const q = query.trim().toLowerCase();
  const matches = options.filter((o) => o.label.toLowerCase().includes(q));
  const show = () => {
    setQuery('');
    setActive(0);
    setOpen(true);
  };
  const pick = (next: string) => {
    setOpen(false);
    onChange(next);
  };

  return (
    <div className={styles.combo}>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open && matches[active] ? `${id}-option-${active}` : undefined}
        autoComplete="off"
        value={open ? query : selected}
        placeholder={open ? selected || placeholder : placeholder}
        onFocus={show}
        onClick={() => !open && show()}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            const next = Math.max(0, Math.min(matches.length - 1, active + step));
            setActive(next);
            setOpen(true);
            document.getElementById(`${id}-option-${next}`)?.scrollIntoView({ block: 'nearest' });
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            const chosen = matches[active];
            if (open && chosen) pick(chosen.value);
          }
        }}
      />
      {open ? (
        <ul id={`${id}-list`} role="listbox">
          {matches.map((o, i) => (
            // The keyboard is handled by the input, which keeps the focus.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={o.value}
              id={`${id}-option-${i}`}
              data-active={i === active}
              role="option"
              aria-selected={o.value === value}
              // Keeps the input focused, so the list is still there when the click lands.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o.value)}
            >
              {o.label}
            </li>
          ))}
          {matches.length === 0 ? <li>No match</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
