import { describe, it, expect, beforeEach } from 'vitest';
import {
  ACADEMIC_STRUCTURE,
  ALL_DEPARTMENTS,
  DEPARTMENT_DROPDOWN_GROUPS,
  OTHER_DEPARTMENT_VALUE,
  getCustomDepartmentOptions,
  resolveEffectiveDepartment,
  isPredefinedDepartment,
} from '../src/lib/departments';
import { registerSchema, VERITAS_UNIVERSITY } from '../src/features/auth/AuthForms';
import { DemoBackend } from '../src/lib/backend/demo-backend';

describe('Veritas University Academic Structure & Department Specification', () => {
  it('contains exactly 13 faculties and 42 approved departments', () => {
    expect(ACADEMIC_STRUCTURE.length).toBe(13);
    expect(ALL_DEPARTMENTS.length).toBe(42);
  });

  it('contains no duplicate departments across all faculties', () => {
    const uniqueDepartments = new Set(ALL_DEPARTMENTS);
    expect(uniqueDepartments.size).toBe(42);
  });

  it('matches all faculties and their exact departments', () => {
    const facultyMap = new Map(
      ACADEMIC_STRUCTURE.map((item) => [item.faculty, item.departments])
    );

    expect(facultyMap.get('Faculty of Law')).toEqual([
      'Law',
      'Public and International Law',
    ]);

    expect(facultyMap.get('Faculty of Management Sciences')).toEqual([
      'Accounting',
      'Business Administration',
      'Finance',
      'Public Administration',
      'Entrepreneurship',
      'Marketing',
    ]);

    expect(facultyMap.get('Faculty of Medical Sciences')).toEqual([
      'Medicine and Surgery',
    ]);

    expect(facultyMap.get('Faculty of Natural and Applied Sciences')).toEqual([
      'Microbiology',
      'Pure and Applied Chemistry',
      'Pure and Applied Physics',
      'Biochemistry',
      'Mathematics',
      'Biotechnology and Environmental Biology',
    ]);

    expect(facultyMap.get('Faculty of Pharmaceutical Sciences')).toEqual([
      'Pharmacy',
      'Pharmaceutics and Pharmaceutical Technology',
      'Clinical Pharmacy',
      'Pharmaceutical and Medicinal Chemistry',
      'Pharmacognosy',
      'Pharmacology and Toxicology',
      'Pharmaceutical Microbiology and Biotechnology',
    ]);

    expect(facultyMap.get('Faculty of Humanities')).toEqual([
      'English and Literary Studies',
      'History and International Relations',
      'Religion and Intercultural Studies',
      'Theatre Arts',
    ]);

    expect(facultyMap.get('Faculty of Social Sciences')).toEqual([
      'Economics',
      'Political Science and Diplomacy',
      'Mass Communication',
      'Peace and Conflict Studies',
    ]);

    expect(facultyMap.get('Faculty of Engineering')).toEqual([
      'Electrical and Electronic Engineering',
      'Computer Engineering',
    ]);

    expect(facultyMap.get('Faculty of Health Sciences')).toEqual([
      'Medical Laboratory Sciences',
      'Nursing Sciences',
    ]);

    expect(facultyMap.get('Faculty of Education')).toEqual([
      'Arts and Social Science Education',
      'Science Education',
      'Educational Foundations',
      'Guidance and Counselling',
    ]);

    expect(facultyMap.get('Ecclesiastical Faculty of Theology')).toEqual([
      'Theology',
    ]);

    expect(facultyMap.get('Ecclesiastical Faculty of Philosophy')).toEqual([
      'Philosophy',
    ]);

    expect(facultyMap.get('Faculty of Computing')).toEqual([
      'Computer and Information Technology',
      'Software Engineering',
    ]);
  });

  it('identifies predefined departments correctly', () => {
    expect(isPredefinedDepartment('Electrical and Electronic Engineering')).toBe(true);
    expect(isPredefinedDepartment('Computer Engineering')).toBe(true);
    expect(isPredefinedDepartment('Medicine and Surgery')).toBe(true);
    expect(isPredefinedDepartment('Theology')).toBe(true);
    expect(isPredefinedDepartment('Robotics Engineering')).toBe(false);
  });
});

describe('Signup Page – 8 Mandatory Test Scenarios (Section 7)', () => {
  let backend: DemoBackend;

  beforeEach(() => {
    backend = new DemoBackend();
  });

  const validBasePayload: {
    name: string;
    email: string;
    password: string;
    universityId: string;
    customDepartment?: string;
    gender: 'Woman';
    interestedIn: 'Man';
    dateOfBirth: string;
    ageConfirmed: boolean;
    conductAccepted: boolean;
  } = {
    name: 'Ada Lovelace',
    email: 'ada@student.veritas.edu.ng',
    password: 'securePassword123',
    universityId: VERITAS_UNIVERSITY,
    gender: 'Woman' as const,
    interestedIn: 'Man' as const,
    dateOfBirth: '2000-01-01',
    ageConfirmed: true,
    conductAccepted: true,
  };

  // Scenario 1: A user selects Electrical and Electronic Engineering
  it('Scenario 1: allows selecting Electrical and Electronic Engineering and passes validation', () => {
    const payload = {
      ...validBasePayload,
      departmentId: 'Electrical and Electronic Engineering',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effective = resolveEffectiveDepartment(payload.departmentId, payload.customDepartment);
    expect(effective).toBe('Electrical and Electronic Engineering');
  });

  // Scenario 2: A user selects Computer Engineering
  it('Scenario 2: allows selecting Computer Engineering and passes validation', () => {
    const payload = {
      ...validBasePayload,
      departmentId: 'Computer Engineering',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effective = resolveEffectiveDepartment(payload.departmentId, payload.customDepartment);
    expect(effective).toBe('Computer Engineering');
  });

  // Scenario 3: A user selects a department from any other faculty
  it('Scenario 3: allows selecting departments from any faculty across the university', () => {
    const sampleDepartments = [
      'Law',
      'Medicine and Surgery',
      'Microbiology',
      'Pharmacy',
      'Philosophy',
      'Software Engineering',
      'Economics',
      'Theology',
      'Medical Laboratory Sciences',
      'Educational Foundations',
    ];

    for (const dept of sampleDepartments) {
      const payload = {
        ...validBasePayload,
        departmentId: dept,
      };
      const parsed = registerSchema.safeParse(payload);
      expect(parsed.success).toBe(true);
      expect(resolveEffectiveDepartment(payload.departmentId)).toBe(dept);
    }
  });

  // Scenario 4: A user selects "Other / Not Listed" and enters a custom department
  it('Scenario 4: resolves custom department when "Other / Not Listed" is selected', () => {
    const payload = {
      ...validBasePayload,
      departmentId: OTHER_DEPARTMENT_VALUE,
      customDepartment: 'Aeronautical and Astronautical Engineering',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effective = resolveEffectiveDepartment(payload.departmentId, payload.customDepartment);
    expect(effective).toBe('Aeronautical and Astronautical Engineering');
    expect(effective).not.toBe(OTHER_DEPARTMENT_VALUE);
  });

  // Scenario 5: A user selects "Other / Not Listed" but leaves the custom field empty
  it('Scenario 5: rejects submission when "Other / Not Listed" is selected with an empty custom field', () => {
    const payloadEmpty = {
      ...validBasePayload,
      departmentId: OTHER_DEPARTMENT_VALUE,
      customDepartment: '',
    };

    const parsedEmpty = registerSchema.safeParse(payloadEmpty);
    expect(parsedEmpty.success).toBe(false);
    if (!parsedEmpty.success) {
      const issues = parsedEmpty.error.issues;
      const customIssue = issues.find((i) => i.path.includes('customDepartment'));
      expect(customIssue).toBeDefined();
      expect(customIssue?.message).toBe('Please enter your department name');
    }

    const payloadUndefined = {
      ...validBasePayload,
      departmentId: OTHER_DEPARTMENT_VALUE,
    };
    const parsedUndefined = registerSchema.safeParse(payloadUndefined);
    expect(parsedUndefined.success).toBe(false);
  });

  // Scenario 6: A user switches from "Other / Not Listed" to a predefined department
  it('Scenario 6: ignores custom field if user switches to a predefined department', () => {
    // User previously typed "Mechatronics" into custom field, but selected "Microbiology"
    const payload = {
      ...validBasePayload,
      departmentId: 'Microbiology',
      customDepartment: 'Mechatronics',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effective = resolveEffectiveDepartment(payload.departmentId, payload.customDepartment);
    // Must be Microbiology, NOT Mechatronics and NOT Other / Not Listed
    expect(effective).toBe('Microbiology');
    expect(effective).not.toBe('Mechatronics');
    expect(effective).not.toBe(OTHER_DEPARTMENT_VALUE);
  });

  // Scenario 7: A user enters only whitespace in the custom department field
  it('Scenario 7: rejects submission when custom department contains only whitespace', () => {
    const payload = {
      ...validBasePayload,
      departmentId: OTHER_DEPARTMENT_VALUE,
      customDepartment: '     \t  \n  ',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const customIssue = parsed.error.issues.find((i) => i.path.includes('customDepartment'));
      expect(customIssue).toBeDefined();
      expect(customIssue?.message).toBe('Please enter your department name');
    }
  });

  // Scenario 8: A user submits the form successfully with a valid department (both predefined and custom)
  it('Scenario 8a: submits successfully with a predefined department and maps to backend profile', async () => {
    const payload = {
      ...validBasePayload,
      email: 'student.eng@student.veritas.edu.ng',
      departmentId: 'Electrical and Electronic Engineering',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effectiveDepartment = resolveEffectiveDepartment(
      payload.departmentId,
      payload.customDepartment
    );

    const res = await backend.signUp({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      universityId: payload.universityId,
      departmentId: effectiveDepartment,
      gender: payload.gender,
      interestedIn: payload.interestedIn,
      dateOfBirth: payload.dateOfBirth,
      ageConfirmed: payload.ageConfirmed,
      conductAccepted: payload.conductAccepted,
    });

    expect(res.user).toBeDefined();
    const session = await backend.getCurrentSession();
    expect(session.profile?.departmentName).toBe('Electrical and Electronic Engineering');
    expect(session.profile?.departmentId).toBe('Electrical and Electronic Engineering');
  });

  it('Scenario 8b: submits successfully with a trimmed custom department and maps to backend profile', async () => {
    const payload = {
      ...validBasePayload,
      email: 'student.ai@student.veritas.edu.ng',
      departmentId: OTHER_DEPARTMENT_VALUE,
      customDepartment: '   Artificial Intelligence & Data Science   ',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(true);

    const effectiveDepartment = resolveEffectiveDepartment(
      payload.departmentId,
      payload.customDepartment
    );

    // Whitespace must be trimmed and NOT Other / Not Listed
    expect(effectiveDepartment).toBe('Artificial Intelligence & Data Science');

    const res = await backend.signUp({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      universityId: payload.universityId,
      departmentId: effectiveDepartment,
      gender: payload.gender,
      interestedIn: payload.interestedIn,
      dateOfBirth: payload.dateOfBirth,
      ageConfirmed: payload.ageConfirmed,
      conductAccepted: payload.conductAccepted,
    });

    expect(res.user).toBeDefined();
    const session = await backend.getCurrentSession();
    expect(session.profile?.departmentName).toBe('Artificial Intelligence & Data Science');
    expect(session.profile?.departmentId).toBe('Artificial Intelligence & Data Science');
  });

  it('rejects form if no department is selected', () => {
    const payload = {
      ...validBasePayload,
      departmentId: '',
    };

    const parsed = registerSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const deptIssue = parsed.error.issues.find((i) => i.path.includes('departmentId'));
      expect(deptIssue).toBeDefined();
      expect(deptIssue?.message).toBe('Please select your department');
    }
  });
});

describe('Signup Page – Single-Option University Dropdown ("Veritas University")', () => {
  it('strictly accepts "Veritas University" and rejects empty or other values', () => {
    const base = {
      name: 'Ada Lovelace',
      email: 'ada@student.veritas.edu.ng',
      password: 'securePassword123',
      departmentId: 'Computer Science',
      gender: 'Woman' as const,
      interestedIn: 'Man' as const,
      dateOfBirth: '2000-01-01',
      ageConfirmed: true,
      conductAccepted: true,
    };

    expect(VERITAS_UNIVERSITY).toBe('Veritas University');
    expect(registerSchema.safeParse({ ...base, universityId: 'Veritas University' }).success).toBe(true);

    const emptyParsed = registerSchema.safeParse({ ...base, universityId: '' });
    expect(emptyParsed.success).toBe(false);
    if (!emptyParsed.success) {
      const uniIssue = emptyParsed.error.issues.find((i) => i.path.includes('universityId'));
      expect(uniIssue?.message).toBe('Please select your university');
    }

    const otherParsed = registerSchema.safeParse({ ...base, universityId: 'Other University' });
    expect(otherParsed.success).toBe(false);
    if (!otherParsed.success) {
      const uniIssue = otherParsed.error.issues.find((i) => i.path.includes('universityId'));
      expect(uniIssue?.message).toBe('Only Veritas University is supported');
    }
  });

  it('persists "Veritas University" in DemoBackend (vuna-demo-v1) during signUp and onboarding', async () => {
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
      await backend.signUp({
        name: 'Chidi Obi',
        email: 'chidi@student.veritas.edu.ng',
        password: 'securePassword123',
        universityId: 'Veritas University',
        departmentId: 'Software Engineering',
        gender: 'Man',
        interestedIn: 'Woman',
        dateOfBirth: '2001-05-12',
        ageConfirmed: true,
        conductAccepted: true,
      });

      const raw = storageMap.get('vuna-demo-v1');
      expect(raw).toBeDefined();
      const persisted = JSON.parse(raw!);
      expect(persisted.currentProfile.universityId).toBe('Veritas University');
      expect(persisted.currentProfile.universityName).toBe('Veritas University');
      expect(persisted.currentProfile.departmentName).toBe('Software Engineering');

      const completed = await backend.completeOnboarding({
        bio: 'Campus coffee enthusiast.',
        interests: ['Music'],
      });
      expect(completed.universityId).toBe('Veritas University');
      expect(completed.universityName).toBe('Veritas University');
      expect(completed.onboardingCompleted).toBe(true);

      const queue = await backend.getDiscoveryQueue({ departmentId: 'Computer Science' });
      expect(queue.length).toBeGreaterThanOrEqual(1);
    } finally {
      (globalThis as any).window = originalWindow;
      (globalThis as any).localStorage = originalLocalStorage;
    }
  });

  it('provides grouped dropdown options for all 42 departments plus custom-department fallback', () => {
    expect(DEPARTMENT_DROPDOWN_GROUPS.length).toBe(13);
    const flattened = DEPARTMENT_DROPDOWN_GROUPS.flatMap((g) => g.options);
    expect(flattened.length).toBe(42);
    expect(flattened[flattened.length - 1]).toEqual({
      value: 'Software Engineering',
      label: 'Software Engineering',
    });

    expect(getCustomDepartmentOptions('Software Engineering')).toEqual([]);
    expect(getCustomDepartmentOptions(OTHER_DEPARTMENT_VALUE)).toEqual([]);
    expect(getCustomDepartmentOptions('  Robotics Engineering  ')).toEqual([
      { value: 'Robotics Engineering', label: 'Robotics Engineering' },
    ]);
  });
});
