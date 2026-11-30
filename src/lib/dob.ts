export interface CalendarDateParts {
  year: number;
  month: number; // 0-indexed (0 = January, 11 = December)
  day: number; // 1-31
}

export const MIN_ELIGIBLE_AGE = 18;
export const MAX_SUPPORTED_AGE = 100;

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Parses a strict YYYY-MM-DD string into local calendar parts without UTC shift.
 */
export function parseIsoDate(value: string): CalendarDateParts | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (month < 0 || month > 11 || day < 1 || day > 31) {
    return null;
  }

  const check = new Date(year, month, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== month ||
    check.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Formats local calendar parts to a strict YYYY-MM-DD string.
 */
export function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats an ISO YYYY-MM-DD date string for display (e.g., "14 May 2004").
 */
export function formatDisplayDate(isoDate: string): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return '';
  return `${parts.day} ${SHORT_MONTHS[parts.month]} ${parts.year}`;
}

/**
 * Calculates age in whole years using local calendar parts.
 */
export function calculateAge(
  isoDate: string,
  referenceDate: Date = new Date()
): number | null {
  const parts = parseIsoDate(isoDate);
  if (!parts) return null;

  let age = referenceDate.getFullYear() - parts.year;
  const monthDiff = referenceDate.getMonth() - parts.month;
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && referenceDate.getDate() < parts.day)
  ) {
    age--;
  }
  return age;
}

/**
 * Returns the latest birth date eligible for 18+ registration.
 */
export function getMaxEligibleBirthDate(
  referenceDate: Date = new Date()
): CalendarDateParts {
  const year = referenceDate.getFullYear() - MIN_ELIGIBLE_AGE;
  const month = referenceDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const day = Math.min(referenceDate.getDate(), daysInMonth);
  return { year, month, day };
}

/**
 * Returns the earliest supported birth year for the calendar selector.
 */
export function getMinEligibleYear(referenceDate: Date = new Date()): number {
  return referenceDate.getFullYear() - MAX_SUPPORTED_AGE;
}

/**
 * Returns the number of days in a given 0-indexed month and year.
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Returns true if the given local calendar date corresponds to age >= 18
 * and within supported bounds.
 */
export function isDateEligible18Plus(
  year: number,
  month: number,
  day: number,
  referenceDate: Date = new Date()
): boolean {
  if (year < getMinEligibleYear(referenceDate)) {
    return false;
  }
  const iso = formatIsoDate(year, month, day);
  const age = calculateAge(iso, referenceDate);
  return age !== null && age >= MIN_ELIGIBLE_AGE;
}

/**
 * Determines the initial month/year opened in the calendar picker.
 * Opens to the selected date if valid, or a student-friendly eligible year (~20 years old).
 */
export function getDefaultCalendarView(
  selectedIso?: string,
  referenceDate: Date = new Date()
): { year: number; month: number } {
  const parsed = selectedIso ? parseIsoDate(selectedIso) : null;
  if (parsed) {
    return { year: parsed.year, month: parsed.month };
  }
  const maxEligible = getMaxEligibleBirthDate(referenceDate);
  return {
    year: maxEligible.year - 2,
    month: 0,
  };
}
