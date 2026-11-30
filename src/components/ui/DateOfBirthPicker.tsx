'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  FULL_MONTHS,
  formatDisplayDate,
  formatIsoDate,
  getDaysInMonth,
  getDefaultCalendarView,
  getMaxEligibleBirthDate,
  getMinEligibleYear,
  isDateEligible18Plus,
  parseIsoDate,
} from '@/lib/dob';
import {
  AnchoredPopoverPosition,
  computeAnchoredPopoverPosition,
} from '@/lib/popover-position';
import { DropdownOption, DropdownSelect } from './DropdownSelect';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

export interface DateOfBirthPickerProps {
  value?: string;
  onChange: (isoDate: string) => void;
  onBlur?: () => void;
  error?: boolean;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function DateOfBirthPicker({
  value = '',
  onChange,
  onBlur,
  error = false,
  id,
  placeholder = 'Select your date of birth',
  disabled = false,
}: DateOfBirthPickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<AnchoredPopoverPosition | null>(null);

  const maxEligible = useMemo(() => getMaxEligibleBirthDate(), []);
  const minYear = useMemo(() => getMinEligibleYear(), []);
  const maxEligibleIso = useMemo(
    () => formatIsoDate(maxEligible.year, maxEligible.month, maxEligible.day),
    [maxEligible]
  );

  const initialView = useMemo(() => getDefaultCalendarView(value), [value]);
  const [viewYear, setViewYear] = useState<number>(initialView.year);
  const [viewMonth, setViewMonth] = useState<number>(initialView.month);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync calendar view whenever the popover opens
  useEffect(() => {
    if (open) {
      const nextView = getDefaultCalendarView(value);
      setViewYear(nextView.year);
      setViewMonth(nextView.month);
    }
  }, [open, value]);

  const computeCoords = useCallback((): AnchoredPopoverPosition | null => {
    const trigger = triggerRef.current;
    if (!trigger) return null;

    return computeAnchoredPopoverPosition(trigger, {
      sideOffset: 6,
      collisionPadding: 12,
      preferredHeight: popoverRef.current?.offsetHeight || 360,
    });
  }, []);

  const updatePosition = useCallback(() => {
    const next = computeCoords();
    if (next) setCoords(next);
  }, [computeCoords]);

  const openPopover = useCallback(() => {
    if (disabled) return;
    const next = computeCoords();
    if (next) setCoords(next);
    setOpen(true);
  }, [disabled, computeCoords]);

  const closePopover = useCallback(() => {
    setOpen(false);
    setCoords(null);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handleAncestorScroll = (e: Event) => {
      const target = e.target;
      if (target instanceof Node) {
        if (popoverRef.current?.contains(target)) return;
        if (target instanceof Element && target.closest('[data-slot="select-popover"]')) {
          return;
        }
      }
      updatePosition();
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', handleAncestorScroll, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', handleAncestorScroll, true);
    };
  }, [open, updatePosition, viewMonth, viewYear]);

  // Close on outside click and Escape (ignoring nested month/year dropdown portals)
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target) ||
        (target instanceof Element && target.closest('[data-slot="select-popover"]'))
      ) {
        return;
      }
      closePopover();
      onBlur?.();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-slot="select-popover"]')) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closePopover();
        onBlur?.();
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, onBlur, closePopover]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = maxEligible.year; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, [maxEligible.year, minYear]);

  const monthOptions: DropdownOption[] = useMemo(
    () =>
      FULL_MONTHS.map((monthName, idx) => ({
        value: String(idx),
        label: monthName,
        disabled: viewYear === maxEligible.year && idx > maxEligible.month,
      })),
    [viewYear, maxEligible.year, maxEligible.month]
  );

  const yearOptions: DropdownOption[] = useMemo(
    () =>
      years.map((yr) => ({
        value: String(yr),
        label: String(yr),
      })),
    [years]
  );

  const canGoPrev = viewYear > minYear || viewMonth > 0;
  const canGoNext =
    viewYear < maxEligible.year ||
    (viewYear === maxEligible.year && viewMonth < maxEligible.month);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (nextYear: number) => {
    setViewYear(nextYear);
    if (nextYear === maxEligible.year && viewMonth > maxEligible.month) {
      setViewMonth(maxEligible.month);
    }
  };

  const handleSelectDay = (day: number) => {
    if (!isDateEligible18Plus(viewYear, viewMonth, day)) return;
    onChange(formatIsoDate(viewYear, viewMonth, day));
    closePopover();
    onBlur?.();
    triggerRef.current?.focus({ preventScroll: true });
  };

  const handleClear = () => {
    onChange('');
    closePopover();
    onBlur?.();
    triggerRef.current?.focus({ preventScroll: true });
  };

  const selectedParts = useMemo(() => parseIsoDate(value), [value]);
  const displayValue = useMemo(() => formatDisplayDate(value), [value]);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);

  const popoverContent =
    open && mounted && coords ? (
      <div
        ref={popoverRef}
        role="dialog"
        aria-modal="false"
        aria-label="Choose date of birth"
        data-slot="dob-popover"
        data-state="open"
        data-side={coords.placement}
        style={{
          position: 'fixed',
          top: coords.top !== undefined ? `${coords.top}px` : undefined,
          bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
          left: `${coords.left}px`,
          width: `${coords.width}px`,
          minWidth: `${coords.width}px`,
          maxHeight: `${coords.maxHeight}px`,
        }}
        className={`z-[60] rounded-xl border border-blush bg-white p-4 shadow-xl shadow-plum/10 overflow-y-auto overscroll-contain ${
          coords.placement === 'top'
            ? 'origin-bottom vuna-dropdown-animate-up'
            : 'origin-top vuna-dropdown-animate-down'
        }`}
      >
        {/* Subtle romantic header */}
        <div className="flex items-center justify-between mb-3">
          <span className="font-serif text-base font-bold text-plum">
            Your Birth Date
          </span>
          <span className="inline-flex items-center rounded-full bg-cream border border-blush px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose">
            18+ Only
          </span>
        </div>

        {/* Month & Year Controls */}
        <div className="flex items-center justify-between gap-1.5 mb-3">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={!canGoPrev}
            aria-label="Previous month"
            className="h-9 w-8 sm:w-9 shrink-0 rounded-[8px] border border-blush bg-cream/70 text-plum flex items-center justify-center transition-colors hover:bg-blush/40 hover:text-wine focus:outline-none focus-visible:ring-2 focus-visible:ring-rose disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="flex-1 min-w-0">
              <DropdownSelect
                ariaLabel="Birth month"
                size="sm"
                searchable={false}
                zIndexClass="z-[80]"
                value={String(viewMonth)}
                onChange={(val) => setViewMonth(Number(val))}
                options={monthOptions}
              />
            </div>

            <div className="w-[78px] sm:w-[88px] shrink-0">
              <DropdownSelect
                ariaLabel="Birth year"
                size="sm"
                searchable={false}
                zIndexClass="z-[80]"
                value={String(viewYear)}
                onChange={(val) => handleYearChange(Number(val))}
                options={yearOptions}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            disabled={!canGoNext}
            aria-label="Next month"
            className="h-9 w-8 sm:w-9 shrink-0 rounded-[8px] border border-blush bg-cream/70 text-plum flex items-center justify-center transition-colors hover:bg-blush/40 hover:text-wine focus:outline-none focus-visible:ring-2 focus-visible:ring-rose disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="text-[11px] font-semibold uppercase tracking-wider text-plum/50 py-1"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Day Cells Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-9" aria-hidden="true" />
          ))}

          {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map((day) => {
            const eligible = isDateEligible18Plus(viewYear, viewMonth, day);
            const isSelected =
              selectedParts?.year === viewYear &&
              selectedParts?.month === viewMonth &&
              selectedParts?.day === day;

            return (
              <button
                key={day}
                type="button"
                disabled={!eligible}
                aria-disabled={!eligible}
                aria-pressed={isSelected}
                aria-label={`${day} ${FULL_MONTHS[viewMonth]} ${viewYear}`}
                onClick={() => handleSelectDay(day)}
                className={`h-9 w-full rounded-[8px] text-xs sm:text-sm font-medium transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-rose ${
                  isSelected
                    ? 'bg-wine text-white font-semibold hover:bg-rose shadow-sm'
                    : eligible
                    ? 'text-plum hover:bg-blush/40 hover:text-wine active:bg-hero-backing'
                    : 'text-plum/30 pointer-events-none'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-blush/50 pt-2.5 mt-3 flex items-center justify-between gap-2 text-[11px] text-plum/60">
          <span>Born on or before {formatDisplayDate(maxEligibleIso)}</span>
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="text-rose font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded px-1"
            >
              Clear
            </button>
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
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={error ? 'true' : undefined}
        data-state={open ? 'open' : 'closed'}
        onClick={() => {
          if (disabled) return;
          if (open) {
            closePopover();
          } else {
            openPopover();
          }
        }}
        className={`w-full min-h-[48px] px-4 rounded-xl bg-white border text-sm shadow-[0_1px_2px_rgba(53,19,38,0.03)] transition-colors duration-200 focus:outline-none focus:ring-4 flex items-center justify-between gap-3 text-left ${
          error
            ? 'border-rose focus:border-rose focus:ring-blush/60'
            : open
            ? 'border-wine ring-4 ring-blush/50'
            : 'border-wine/20 hover:border-wine/40 focus:border-wine focus:ring-blush/50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span className={displayValue ? 'text-plum' : 'text-stone-400'}>
          {displayValue || placeholder}
        </span>
        <CalendarIcon
          className={`pointer-events-none w-4 h-4 shrink-0 transition-colors duration-200 ${
            open || error ? 'text-rose' : 'text-wine'
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && popoverContent ? createPortal(popoverContent, document.body) : null}
    </div>
  );
}
