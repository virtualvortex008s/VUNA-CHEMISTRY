import { describe, it, expect } from 'vitest';
import { registerSchema, VERITAS_UNIVERSITY } from '../src/features/auth/AuthForms';
import { DemoBackend } from '../src/lib/backend/demo-backend';
import {
  INTERESTED_IN_OPTIONS,
  getDefaultInterestedIn,
  normalizeInterestedIn,
} from '../src/lib/preferences';

describe('Interested In Preference Restriction ("Man" and "Woman" only)', () => {
  it('exposes strictly Man and Woman options and normalizes legacy values', () => {
    expect(INTERESTED_IN_OPTIONS).toEqual(['Man', 'Woman']);

    expect(getDefaultInterestedIn('Woman')).toBe('Man');
    expect(getDefaultInterestedIn('Man')).toBe('Woman');
    expect(getDefaultInterestedIn('Non-binary')).toBe('Man');
    expect(getDefaultInterestedIn(undefined)).toBe('Man');

    expect(normalizeInterestedIn('Man', 'Man')).toBe('Man');
    expect(normalizeInterestedIn('Woman', 'Woman')).toBe('Woman');
    expect(normalizeInterestedIn('Everyone', 'Woman')).toBe('Man');
    expect(normalizeInterestedIn('Everyone', 'Man')).toBe('Woman');
    expect(normalizeInterestedIn('', 'Man')).toBe('Woman');
  });

  it('registerSchema strictly accepts Man and Woman and rejects Everyone', () => {
    const base = {
      name: 'Chioma Okafor',
      email: 'chioma@student.veritas.edu.ng',
      password: 'securePassword123',
      universityId: VERITAS_UNIVERSITY,
      departmentId: 'Computer Science',
      gender: 'Woman' as const,
      dateOfBirth: '2004-05-14',
      ageConfirmed: true,
      conductAccepted: true,
    };

    expect(registerSchema.safeParse({ ...base, interestedIn: 'Man' }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, interestedIn: 'Woman' }).success).toBe(true);

    const legacyParsed = registerSchema.safeParse({ ...base, interestedIn: 'Everyone' });
    expect(legacyParsed.success).toBe(false);

    const invalidParsed = registerSchema.safeParse({ ...base, interestedIn: 'Other' });
    expect(invalidParsed.success).toBe(false);
  });

  it('persists Man/Woman across signUp, settings, and discovery filtering in DemoBackend', async () => {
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

      // 1. Sign up selecting "Man"
      await backend.signUp({
        name: 'Amaka Nwosu',
        email: 'amaka@student.veritas.edu.ng',
        password: 'securePassword123',
        universityId: VERITAS_UNIVERSITY,
        departmentId: 'Computer Science',
        gender: 'Woman',
        interestedIn: 'Man',
        dateOfBirth: '2004-05-14',
        ageConfirmed: true,
        conductAccepted: true,
      });

      let settings = await backend.getSettings();
      expect(settings.interestedIn).toBe('Man');

      // Discovery filtered by "Man" returns only Men
      const menQueue = await backend.getDiscoveryQueue({ interestedIn: 'Man' });
      expect(menQueue.length).toBeGreaterThan(0);
      expect(menQueue.every((p) => p.gender === 'Man')).toBe(true);

      // 2. Switch preference to "Woman" via updateSettings (Onboarding/Profile/Settings)
      settings = await backend.updateSettings({ interestedIn: 'Woman' });
      expect(settings.interestedIn).toBe('Woman');

      const womenQueue = await backend.getDiscoveryQueue({ interestedIn: 'Woman' });
      expect(womenQueue.length).toBeGreaterThan(0);
      expect(womenQueue.every((p) => p.gender === 'Woman')).toBe(true);

      // 3. Verify legacy "Everyone" stored in vuna-demo-v1 is normalized automatically
      const raw = JSON.parse(storageMap.get('vuna-demo-v1')!);
      raw.settings.interestedIn = 'Everyone';
      storageMap.set('vuna-demo-v1', JSON.stringify(raw));

      const migratedSettings = await backend.getSettings();
      expect(migratedSettings.interestedIn).toBe('Man'); // opposite of currentProfile gender 'Woman'
    } finally {
      (globalThis as any).window = originalWindow;
      (globalThis as any).localStorage = originalLocalStorage;
    }
  });
});
