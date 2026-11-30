'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  AnchoredPopoverPosition,
  computeAnchoredPopoverPosition,
} from '@/lib/popover-position';

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface DropdownGroup {
  label: string;
  options: DropdownOption[];
}

export interface DropdownSelectProps {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options?: DropdownOption[];
  groups?: DropdownGroup[];
  footerOptions?: DropdownOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  error?: boolean;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  size?: 'default' | 'sm';
  zIndexClass?: string;
}

interface PopoverCoords extends AnchoredPopoverPosition {
  maxListHeight: number;
}

export function DropdownSelect({
  value = '',
  onChange,
  onBlur,
  options = [],
  groups = [],
  footerOptions = [],
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  searchable,
  error = false,
  disabled = false,
  id,
  ariaLabel,
  size = 'default',
  zIndexClass = 'z-[70]',
}: DropdownSelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const allFlatOptions = useMemo(() => {
    const grouped = groups.flatMap((g) => g.options);
    return [...options, ...grouped, ...footerOptions];
  }, [options, groups, footerOptions]);

  const isSearchable = searchable ?? allFlatOptions.length > 10;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredOptions = useMemo(() => {
    if (!normalizedQuery) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(normalizedQuery)
    );
  }, [options, normalizedQuery]);

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return groups;
    return groups
      .map((group) => {
        if (group.label.toLowerCase().includes(normalizedQuery)) {
          return group;
        }
        const matchingOptions = group.options.filter((opt) =>
          opt.label.toLowerCase().includes(normalizedQuery)
        );
        return { ...group, options: matchingOptions };
      })
      .filter((group) => group.options.length > 0);
  }, [groups, normalizedQuery]);

  const visibleEnabledOptions = useMemo(() => {
    const grouped = filteredGroups.flatMap((g) => g.options);
    return [...filteredOptions, ...grouped, ...footerOptions].filter(
      (opt) => !opt.disabled
    );
  }, [filteredOptions, filteredGroups, footerOptions]);

  const selectedOption = useMemo(
    () => allFlatOptions.find((opt) => opt.value === value && opt.value !== ''),
    [allFlatOptions, value]
  );

  const computeCoords = useCallback((): PopoverCoords | null => {
    const trigger = triggerRef.current;
    if (!trigger) return null;

    const pos = computeAnchoredPopoverPosition(trigger, {
      sideOffset: 6,
      collisionPadding: 12,
      preferredHeight: 220,
      maxHeightRatio: 0.52,
    });

    const searchHeaderHeight = isSearchable ? 50 : 0;
    const maxListHeight = Math.min(
      240,
      Math.max(100, pos.maxHeight - searchHeaderHeight - 12)
    );

    return {
      ...pos,
      maxListHeight,
    };
  }, [isSearchable]);

  const updatePosition = useCallback(() => {
    const next = computeCoords();
    if (next) setCoords(next);
  }, [computeCoords]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    const next = computeCoords();
    if (next) setCoords(next);
    setOpen(true);
  }, [disabled, computeCoords]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setCoords(null);
  }, []);

  const scrollOptionIntoView = useCallback((optValue: string) => {
    const list = listRef.current;
    const el = optionRefs.current.get(optValue);
    if (!list || !el) return;

    const elTop = el.offsetTop;
    const elBottom = elTop + el.offsetHeight;
    const viewTop = list.scrollTop;
    const viewBottom = viewTop + list.clientHeight;

    if (elTop < viewTop) {
      list.scrollTop = elTop;
    } else if (elBottom > viewBottom) {
      list.scrollTop = elBottom - list.clientHeight;
    }
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handleAncestorScroll = (e: Event) => {
      if (
        popoverRef.current &&
        e.target instanceof Node &&
        popoverRef.current.contains(e.target)
      ) {
        return;
      }
      updatePosition();
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', handleAncestorScroll, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', handleAncestorScroll, true);
    };
  }, [open, updatePosition]);

  // Reset search, highlight selected option, and scroll list container when opening
  useEffect(() => {
    if (!open) {
      setHighlightedValue(null);
      setSearchQuery('');
      return;
    }

    const initial =
      selectedOption?.value ?? visibleEnabledOptions[0]?.value ?? null;
    setHighlightedValue(initial);

    const raf = requestAnimationFrame(() => {
      if (initial) {
        scrollOptionIntoView(initial);
      }
      if (isSearchable && typeof window !== 'undefined' && window.innerWidth >= 800) {
        searchInputRef.current?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [open, isSearchable, scrollOptionIntoView]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep highlighted item valid while filtering
  useEffect(() => {
    if (!open) return;
    if (
      !highlightedValue ||
      !visibleEnabledOptions.some((opt) => opt.value === highlightedValue)
    ) {
      setHighlightedValue(visibleEnabledOptions[0]?.value ?? null);
    }
  }, [open, visibleEnabledOptions, highlightedValue]);

  const handleSelect = useCallback(
    (opt: DropdownOption) => {
      if (opt.disabled) return;
      onChange(opt.value);
      closeMenu();
      onBlur?.();
      triggerRef.current?.focus({ preventScroll: true });
    },
    [onChange, onBlur, closeMenu]
  );

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
      onBlur?.();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closeMenu();
        onBlur?.();
        triggerRef.current?.focus({ preventScroll: true });
        return;
      }

      if (visibleEnabledOptions.length === 0) return;
      const currentIdx = visibleEnabledOptions.findIndex(
        (opt) => opt.value === highlightedValue
      );

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx =
          currentIdx < visibleEnabledOptions.length - 1 ? currentIdx + 1 : 0;
        const nextVal = visibleEnabledOptions[nextIdx].value;
        setHighlightedValue(nextVal);
        scrollOptionIntoView(nextVal);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx =
          currentIdx > 0 ? currentIdx - 1 : visibleEnabledOptions.length - 1;
        const prevVal = visibleEnabledOptions[prevIdx].value;
        setHighlightedValue(prevVal);
        scrollOptionIntoView(prevVal);
      } else if (e.key === 'Home' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        const firstVal = visibleEnabledOptions[0].value;
        setHighlightedValue(firstVal);
        scrollOptionIntoView(firstVal);
      } else if (e.key === 'End' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        const lastVal = visibleEnabledOptions[visibleEnabledOptions.length - 1].value;
        setHighlightedValue(lastVal);
        scrollOptionIntoView(lastVal);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement === searchInputRef.current && e.key === ' ') {
          return;
        }
        if (
          document.activeElement === triggerRef.current ||
          popoverRef.current?.contains(document.activeElement)
        ) {
          e.preventDefault();
          const activeOpt =
            visibleEnabledOptions.find((o) => o.value === highlightedValue) ||
            visibleEnabledOptions[0];
          if (activeOpt) {
            handleSelect(activeOpt);
          }
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, onBlur, visibleEnabledOptions, highlightedValue, handleSelect, closeMenu, scrollOptionIntoView]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      openMenu();
    }
  };

  const isCompact = size === 'sm';

  const renderOptionButton = (opt: DropdownOption, accent = false) => {
    const isSelected = opt.value === value && opt.value !== '';
    const isHighlighted = opt.value === highlightedValue;

    return (
      <button
        key={opt.value || opt.label}
        ref={(el) => {
          if (el) optionRefs.current.set(opt.value, el);
          else optionRefs.current.delete(opt.value);
        }}
        type="button"
        role="option"
        aria-selected={isSelected}
        aria-disabled={opt.disabled || undefined}
        disabled={opt.disabled}
        onMouseEnter={() => {
          if (!opt.disabled) setHighlightedValue(opt.value);
        }}
        onClick={() => handleSelect(opt)}
        className={`w-full rounded-lg text-left flex items-center justify-between transition-colors focus:outline-none ${
          isCompact ? 'px-2.5 py-1.5 text-xs gap-1.5' : 'px-3 py-2 text-sm gap-2'
        } ${
          opt.disabled
            ? 'text-plum/35 cursor-not-allowed'
            : isSelected
            ? 'bg-cream text-plum font-semibold'
            : isHighlighted
            ? 'bg-blush/45 text-plum'
            : accent
            ? 'text-wine font-semibold hover:bg-blush/45 hover:text-plum'
            : 'text-plum hover:bg-blush/45'
        }`}
      >
        <span className="truncate">{opt.label}</span>
        {isSelected && (
          <Check
            className={`${isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-wine shrink-0`}
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  const hasMatches = filteredOptions.length > 0 || filteredGroups.length > 0;

  const popoverContent =
    open && mounted && coords ? (
      <div
        ref={popoverRef}
        role="listbox"
        aria-label={ariaLabel}
        data-slot="select-popover"
        data-state="open"
        data-side={coords.placement}
        style={{
          position: 'fixed',
          top: coords.top !== undefined ? `${coords.top}px` : undefined,
          bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
          left: `${coords.left}px`,
          width: `${coords.width}px`,
          minWidth: `${coords.width}px`,
        }}
        className={`${zIndexClass} rounded-xl border border-blush bg-white shadow-xl shadow-plum/10 overflow-hidden ${
          coords.placement === 'top'
            ? 'origin-bottom vuna-dropdown-animate-up'
            : 'origin-top vuna-dropdown-animate-down'
        }`}
      >
        {isSearchable && (
          <div className="bg-cream/60 border-b border-blush/60 p-2">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-2.5 w-3.5 h-3.5 text-wine/60"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full h-9 pl-8 pr-7 rounded-lg bg-white border border-blush text-xs sm:text-sm text-plum placeholder:text-plum/45 focus:outline-none focus:border-rose focus:ring-2 focus:ring-blush"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 p-0.5 rounded text-wine/60 hover:text-rose focus:outline-none"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <div
          ref={listRef}
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          style={{
            maxHeight: `${coords.maxListHeight}px`,
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch',
          }}
          className="relative vuna-scrollbar max-h-60 overflow-y-auto overscroll-contain touch-pan-y flex flex-col gap-0.5 p-1.5"
        >
          {filteredOptions.map((opt) => renderOptionButton(opt))}

          {filteredGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-0.5 mt-1 first:mt-0">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-rose/90 bg-cream/80 rounded-lg">
                {group.label}
              </div>
              {group.options.map((opt) => renderOptionButton(opt))}
            </div>
          ))}

          {!hasMatches && (
            <div className="px-3 py-3 text-xs text-plum/60 text-center">
              No matching options found.
            </div>
          )}

          {footerOptions.length > 0 && (
            <div className="border-t border-blush/50 pt-1 mt-1 flex flex-col gap-0.5">
              {footerOptions.map((opt) => renderOptionButton(opt, true))}
            </div>
          )}
        </div>
      </div>
    ) : null;

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={error ? 'true' : undefined}
        data-state={open ? 'open' : 'closed'}
        onClick={() => {
          if (disabled) return;
          if (open) {
            closeMenu();
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`group w-full border transition-colors duration-200 focus:outline-none focus:ring-4 flex items-center justify-between text-left ${
          isCompact
            ? 'h-9 px-2.5 rounded-[8px] bg-cream border-blush text-xs sm:text-sm font-semibold gap-1.5'
            : 'min-h-[48px] px-4 rounded-xl bg-white text-sm shadow-[0_1px_2px_rgba(53,19,38,0.03)] gap-2'
        } ${
          error
            ? 'border-rose focus:border-rose focus:ring-blush/60'
            : open
            ? 'border-wine ring-4 ring-blush/50'
            : isCompact
            ? 'border-blush hover:border-rose/70 focus:border-wine focus:ring-blush/50'
            : 'border-wine/20 hover:border-wine/40 focus:border-wine focus:ring-blush/50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span className={`truncate ${selectedOption ? 'text-plum' : 'text-stone-400'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`pointer-events-none shrink-0 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180 ${
            isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'
          } ${
            open
              ? 'text-rose'
              : error
              ? 'text-rose'
              : 'text-wine/75 group-hover:text-rose'
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && popoverContent ? createPortal(popoverContent, document.body) : null}
    </div>
  );
}
