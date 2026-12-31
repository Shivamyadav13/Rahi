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
  const selected = options.find((o) => o.value === value)?.label ?? '';
  const q = query.trim().toLowerCase();
  const matches = options.filter((o) => o.label.toLowerCase().includes(q));
  const show = () => {
    setQuery('');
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
        autoComplete="off"
        value={open ? query : selected}
        placeholder={open ? selected || placeholder : placeholder}
        onFocus={show}
        onClick={() => !open && show()}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'Enter') {
            e.preventDefault();
            if (open && matches[0]) pick(matches[0].value);
          }
        }}
      />
      {open ? (
        <ul id={`${id}-list`} role="listbox">
          {matches.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              // Keeps the input focused, so the list is still there when the click lands.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o.value)}
            >
              {o.label}
            </li>
          ))}
          {matches.length === 0 ? <li aria-disabled="true">No match</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
