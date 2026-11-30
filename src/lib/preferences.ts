import { Gender, InterestedIn, ReportReason } from '@/types/domain';

export const INTERESTED_IN_OPTIONS: readonly InterestedIn[] = ['Man', 'Woman'] as const;

export const REPORT_REASON_OPTIONS: readonly { value: ReportReason; label: ReportReason }[] = [
  { value: 'Inappropriate behavior', label: 'Inappropriate behavior' },
  { value: 'Fake profile or impersonation', label: 'Fake profile or impersonation' },
  { value: 'Harassment', label: 'Harassment' },
  { value: 'Safety concern', label: 'Safety concern' },
] as const;

/**
 * Returns the default InterestedIn preference when none is explicitly chosen.
 * Defaults to the opposite binary gender when known, otherwise "Man".
 */
export function getDefaultInterestedIn(gender?: Gender | null): InterestedIn {
  if (gender === 'Man') {
    return 'Woman';
  }
  return 'Man';
}

/**
 * Normalizes any persisted or legacy InterestedIn value (e.g. legacy "Everyone")
 * into a valid "Man" | "Woman" option.
 */
export function normalizeInterestedIn(
  value?: string | null,
  gender?: Gender | null
): InterestedIn {
  if (value === 'Man' || value === 'Woman') {
    return value;
  }
  return getDefaultInterestedIn(gender);
}
