import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './Icon';

export interface DropdownOption {
  value: string;
  label: string;
  hint?: string;
}

interface DropdownProps {
  /** Accessible name of the menu, e.g. "Almacén". */
  label: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  /** Content of the trigger before the selected label (e.g. an icon). */
  leading?: ReactNode;
  className?: string;
}

/** Menu button with single-choice items (WAI-ARIA menu pattern). */
export function Dropdown({ label, options, value, onChange, leading, className = 'top-select' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const selected = options.find((o) => o.value === value);

  const focusItem = (i: number) => {
    const n = options.length;
    itemRefs.current[((i % n) + n) % n]?.focus();
  };

  const openMenu = (focusIndex?: number) => {
    setOpen(true);
    const start = focusIndex ?? Math.max(0, options.findIndex((o) => o.value === value));
    requestAnimationFrame(() => focusItem(start));
  };

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openMenu();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openMenu(options.length - 1);
    }
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focusItem(i + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focusItem(i - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusItem(0);
        break;
      case 'End':
        e.preventDefault();
        focusItem(options.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        close(true);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <div className="dropdown" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={className}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${label}: ${selected?.label ?? ''}`}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={onTriggerKey}
      >
        {leading}
        {selected?.label}
        <Icon name="chevronDown" size={12} strokeWidth={2} style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label={label} className="dropdown__menu" onKeyDown={onMenuKey}>
          {options.map((o, i) => {
            const checked = o.value === value;
            return (
              <button
                key={o.value}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                className="dropdown__item"
                onClick={() => {
                  onChange(o.value);
                  close(true);
                }}
              >
                <span className="dropdown__check">{checked && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
                <span className="dropdown__text">
                  <span>{o.label}</span>
                  {o.hint && <small>{o.hint}</small>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
