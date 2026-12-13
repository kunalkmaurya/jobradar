'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';

type Props = {
  label: string;
  allLabel: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className: string;
};

export function CompanyFilterSelect({
  label,
  allLabel,
  value,
  options,
  onChange,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = [allLabel, ...options];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  const focusOption = (index: number) => optionRefs.current[index]?.focus();
  const openMenu = (index: number) => {
    setOpen(true);
    requestAnimationFrame(() => focusOption(index));
  };
  const select = (item: string) => {
    onChange(item);
    setOpen(false);
    trigger.current?.focus();
  };
  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(event.key === 'ArrowDown' ? 0 : items.length - 1);
    }
  };
  const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption((index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      focusOption(event.key === 'Home' ? 0 : items.length - 1);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={root} className="relative min-w-0">
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? id : undefined}
        onClick={() => (open ? setOpen(false) : openMenu(Math.max(0, items.indexOf(value))))}
        onKeyDown={handleTriggerKeyDown}
        className={`${className} flex items-center justify-between gap-2 text-left cursor-pointer`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-(--text-secondary) transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          id={id}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-md border border-(--border-subtle) bg-(--bg-surface) p-1 shadow-lg"
        >
          {items.map((item, index) => (
            <button
              key={item}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              type="button"
              role="option"
              aria-selected={value === item}
              onClick={() => select(item)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              className={`flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-sm cursor-pointer outline-none hover:bg-(--bg-surface-hover) focus-visible:bg-(--bg-surface-hover) ${value === item ? 'font-medium text-(--accent-primary)' : 'text-(--text-primary)'}`}
            >
              <Check
                className={`h-4 w-4 shrink-0 ${value === item ? 'opacity-100' : 'opacity-0'}`}
                aria-hidden="true"
              />
              <span className="truncate">{item}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
