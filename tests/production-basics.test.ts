import { describe, expect, it } from 'vitest';
import { calculateAge, parseIsoDate } from '../src/lib/dob';
import { getDefaultInterestedIn, normalizeInterestedIn } from '../src/lib/preferences';
import { OTHER_DEPARTMENT_VALUE, resolveEffectiveDepartment } from '../src/lib/departments';

describe('production registration and discovery helpers', () => {
  it('rejects impossible and underage dates while accepting adult dates', () => {
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(calculateAge('2015-01-01')).toBeLessThan(18);
    expect(calculateAge('2000-01-01')).toBeGreaterThanOrEqual(18);
  });

  it('normalizes discovery preferences to supported values', () => {
    expect(getDefaultInterestedIn('Woman')).toBe('Man');
    expect(normalizeInterestedIn('Everyone' as never, 'Man')).toBe('Woman');
    expect(normalizeInterestedIn('Man', 'Woman')).toBe('Man');
  });

  it('uses a supplied department name only when Other is selected', () => {
    expect(resolveEffectiveDepartment('Computer Science', '')).toBe('Computer Science');
    expect(resolveEffectiveDepartment(OTHER_DEPARTMENT_VALUE, '  New Programme  ')).toBe('New Programme');
  });
});
