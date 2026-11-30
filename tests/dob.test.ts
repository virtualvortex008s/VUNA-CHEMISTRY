import { describe, it, expect } from 'vitest';
import {
  calculateAge,
  formatDisplayDate,
  formatIsoDate,
  getDefaultCalendarView,
  getMaxEligibleBirthDate,
  isDateEligible18Plus,
  parseIsoDate,
} from '../src/lib/dob';
import { registerSchema, VERITAS_UNIVERSITY } from '../src/features/auth/AuthForms';
import { DemoBackend } from '../src/lib/backend/demo-backend';

describe('Date of Birth Helpers & 18+ Eligibility Rules', () => {
  const refDate = new Date(2026, 10, 30); // Nov 30, 2026

  it('parses and formats strict YYYY-MM-DD dates without timezone shift', () => {
    expect(parseIsoDate('2004-05-14')).toEqual({ year: 2004, month: 4, day: 14 });
    expect(formatIsoDate(2004, 4, 14)).toBe('2004-05-14');
    expect(formatDisplayDate('2004-05-14')).toBe('14 May 2004');

    expect(parseIsoDate('2004-02-30')).toBeNull();
    expect(parseIsoDate('2004-13-01')).toBeNull();
    expect(parseIsoDate('not-a-date')).toBeNull();
  });

  it('enforces exact 18+ birthday boundary', () => {
    // Exactly 18 on Nov 30, 2026 -> Nov 30, 2008
    expect(calculateAge('2008-11-30', refDate)).toBe(18);
    expect(isDateEligible18Plus(2008, 10, 30, refDate)).toBe(true);

    // Turns 18 tomorrow (Dec 1, 2008) -> still 17
    expect(calculateAge('2008-12-01', refDate)).toBe(17);
    expect(isDateEligible18Plus(2008, 11, 1, refDate)).toBe(false);

    // Future date
    expect(isDateEligible18Plus(2025, 0, 1, refDate)).toBe(false);

    // Max eligible birth date
    expect(getMaxEligibleBirthDate(refDate)).toEqual({ year: 2008, month: 10, day: 30 });
  });

  it('opens calendar by default to an eligible student year rather than current year', () => {
    const view = getDefaultCalendarView('', refDate);
    expect(view.year).toBe(2006);
    expect(view.year).toBeLessThanOrEqual(getMaxEligibleBirthDate(refDate).year);

    const selectedView = getDefaultCalendarView('2003-08-21', refDate);
    expect(selectedView).toEqual({ year: 2003, month: 7 });
  });
});

describe('Signup Form Schema & DemoBackend Date of Birth Persistence', () => {
  const validPayload = {
    name: 'Amaka Nwosu',
    email: 'amaka@student.veritas.edu.ng',
    password: 'securePassword123',
    universityId: VERITAS_UNIVERSITY,
    departmentId: 'Computer Science',
    gender: 'Woman' as const,
    interestedIn: 'Man' as const,
    ageConfirmed: true,
    conductAccepted: true,
  };

  it('validates dateOfBirth in registerSchema and rejects under-18 or empty values', () => {
    expect(
      registerSchema.safeParse({ ...validPayload, dateOfBirth: '2004-05-14' }).success
    ).toBe(true);

    const emptyDob = registerSchema.safeParse({ ...validPayload, dateOfBirth: '' });
    expect(emptyDob.success).toBe(false);
    if (!emptyDob.success) {
      const issue = emptyDob.error.issues.find((i) => i.path.includes('dateOfBirth'));
      expect(issue?.message).toBe('Please select your date of birth');
    }

    const under18Year = new Date().getFullYear() - 16;
    const under18Dob = registerSchema.safeParse({
      ...validPayload,
      dateOfBirth: `${under18Year}-01-15`,
    });
    expect(under18Dob.success).toBe(false);
    if (!under18Dob.success) {
      const issue = under18Dob.error.issues.find((i) => i.path.includes('dateOfBirth'));
      expect(issue?.message).toBe('You must be at least 18 years old to join VunaChemistry');
    }
  });

  it('persists dateOfBirth and calculated age in DemoBackend (vuna-demo-v1)', async () => {
    const storageMap = new Map<string, string>();
    const originalWindow = (globalThis as any).window;
    const originalLocalStorage = (globalThis as any).localStorage;

    (globalThis as any).window = {};
    (globalThis as any).localStorage = {
      getItem: (key: string) => storageMap.get(key) ?? null,
      setItem: (key: string, value: string) => storageMap.set(key, value),
      removeItem: (key: string) => storageMap.delete(key),
    };

    try {
      const backend = new DemoBackend();
      const dob = '2004-05-14';
      const expectedAge = calculateAge(dob);

      const res = await backend.signUp({
        ...validPayload,
        dateOfBirth: dob,
      });

      expect(res.error).toBeUndefined();
      expect(res.user).toBeDefined();

      const raw = storageMap.get('vuna-demo-v1');
      expect(raw).toBeDefined();
      const persisted = JSON.parse(raw!);
      expect(persisted.accountPrivate.dateOfBirth).toBe(dob);
      expect(persisted.currentProfile.age).toBe(expectedAge);

      const session = await backend.getCurrentSession();
      expect(session.profile?.age).toBe(expectedAge);

      // Under-18 signup must also be rejected at the backend layer
      const under18Year = new Date().getFullYear() - 16;
      const rejected = await backend.signUp({
        ...validPayload,
        dateOfBirth: `${under18Year}-06-15`,
      });
      expect(rejected.error).toBe('You must be at least 18 years old to join VunaChemistry.');
    } finally {
      (globalThis as any).window = originalWindow;
      (globalThis as any).localStorage = originalLocalStorage;
    }
  });
});
