import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  /** Línea secundaria opcional (por ejemplo, recinto y fecha). */
  description?: string;
  disabled?: boolean;
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  /** Oculta visualmente el label (sigue disponible para lectores de pantalla). */
  hideLabel?: boolean;
  className?: string;
  id?: string;
}

/**
 * Select personalizado con patrón listbox (WAI-ARIA): mismo tratamiento visual que
 * TextField, navegación por teclado, búsqueda por tipeo y apertura hacia arriba
 * cuando no hay espacio debajo.
 */
export const Select: React.FC<SelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Selecciona una opción',
  disabled,
  hideLabel,
  className = '',
  id,
}) => {
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ buffer: '', timer: 0 });

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const firstEnabled = useCallback(
    (from: number, step: 1 | -1) => {
      for (let i = from, n = 0; n < options.length; i += step, n++) {
        const idx = (i + options.length) % options.length;
        if (!options[idx].disabled) return idx;
      }
      return -1;
    },
    [options]
  );

  const openList = (index?: number) => {
    if (disabled || options.length === 0) return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setPlacement(below < 300 && rect.top > below ? 'top' : 'bottom');
    }
    setActiveIndex(index ?? (selectedIndex >= 0 ? selectedIndex : firstEnabled(0, 1)));
    setOpen(true);
  };

  const closeList = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    closeList();
  };

  // Foco en la lista al abrir (aria-activedescendant marca la opción activa)
  useLayoutEffect(() => {
    if (open) listRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Mantiene visible la opción activa
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cierra al hacer clic fuera
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeList(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const runTypeahead = (char: string) => {
    const t = typeahead.current;
    window.clearTimeout(t.timer);
    t.buffer += char.toLowerCase();
    t.timer = window.setTimeout(() => (t.buffer = ''), 600);
    const start = activeIndex >= 0 ? activeIndex : 0;
    for (let n = 0; n < options.length; n++) {
      const idx = (start + (t.buffer.length === 1 ? 1 : 0) + n) % options.length;
      if (!options[idx].disabled && options[idx].label.toLowerCase().startsWith(t.buffer)) {
        if (open) setActiveIndex(idx);
        else onChange(options[idx].value);
        return;
      }
    }
  };

  const onButtonKeyDown = (e: React.KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      openList(e.key === 'ArrowUp' ? firstEnabled(selectedIndex >= 0 ? selectedIndex - 1 : options.length - 1, -1) : undefined);
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      runTypeahead(e.key);
    }
  };

  const onListKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i) => firstEnabled(i + 1, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i) => firstEnabled(i - 1, -1));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(firstEnabled(0, 1));
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(firstEnabled(options.length - 1, -1));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(activeIndex);
        break;
      case 'Escape':
        e.preventDefault();
        closeList();
        break;
      case 'Tab':
        closeList(false);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) runTypeahead(e.key);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <span
        id={labelId}
        className={hideLabel ? 'sr-only' : 'mb-1.5 block text-sm font-semibold text-foreground'}
        onClick={() => buttonRef.current?.focus()}
      >
        {label}
      </span>

      <button
        ref={buttonRef}
        type="button"
        id={`${baseId}-button`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelId} ${baseId}-button`}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={onButtonKeyDown}
        className={`flex h-[46px] w-full items-center gap-3 rounded-[10px] border bg-surface pl-4 pr-3 text-left text-body text-foreground transition-[border-color,box-shadow] duration-150 focus:outline-none disabled:bg-canvas disabled:text-muted-foreground ${
          open
            ? 'border-brand ring-[3px] ring-brand-soft'
            : 'border-line hover:border-foreground/30 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand-soft'
        }`}
      >
        <span className={`min-w-0 flex-1 truncate font-medium ${selected ? '' : 'text-muted-foreground'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          onKeyDown={onListKeyDown}
          className={`absolute left-0 right-0 z-30 max-h-[320px] overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-surface p-1.5 shadow-lifted focus:outline-none motion-safe:animate-[select-in_160ms_cubic-bezier(0.22,1,0.36,1)] ${
            placement === 'top' ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top'
          }`}
        >
          {options.map((option, i) => {
            const isSelected = option.value === value;
            const isActive = i === activeIndex;
            return (
              <li
                key={option.value}
                id={optionId(i)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onPointerMove={() => !option.disabled && activeIndex !== i && setActiveIndex(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-start gap-3 rounded-[10px] px-3 py-2.5 transition-colors duration-100 ${
                  option.disabled ? 'cursor-not-allowed opacity-40' : isActive ? 'bg-canvas' : ''
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className={`line-clamp-2 leading-snug ${isSelected ? 'font-bold text-foreground' : 'font-medium text-foreground'}`}>
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="mt-0.5 block truncate text-label font-normal text-muted-foreground">
                      {option.description}
                    </span>
                  )}
                </span>
                <Check
                  className={`mt-0.5 h-[18px] w-[18px] shrink-0 text-brand ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                  aria-hidden="true"
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Select;
