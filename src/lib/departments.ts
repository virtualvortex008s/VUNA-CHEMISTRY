/**
 * Veritas University Abuja Academic Structure
 * 
 * Reusable data structure containing all faculties and their respective departments
 * as approved by Veritas University Abuja.
 */

export interface FacultyStructure {
  faculty: string;
  departments: readonly string[];
}

export const ACADEMIC_STRUCTURE: readonly FacultyStructure[] = [
  {
    faculty: 'Faculty of Law',
    departments: [
      'Law',
      'Public and International Law',
    ],
  },
  {
    faculty: 'Faculty of Management Sciences',
    departments: [
      'Accounting',
      'Business Administration',
      'Finance',
      'Public Administration',
      'Entrepreneurship',
      'Marketing',
    ],
  },
  {
    faculty: 'Faculty of Medical Sciences',
    departments: [
      'Medicine and Surgery',
    ],
  },
  {
    faculty: 'Faculty of Natural and Applied Sciences',
    departments: [
      'Microbiology',
      'Pure and Applied Chemistry',
      'Pure and Applied Physics',
      'Biochemistry',
      'Mathematics',
      'Biotechnology and Environmental Biology',
    ],
  },
  {
    faculty: 'Faculty of Pharmaceutical Sciences',
    departments: [
      'Pharmacy',
      'Pharmaceutics and Pharmaceutical Technology',
      'Clinical Pharmacy',
      'Pharmaceutical and Medicinal Chemistry',
      'Pharmacognosy',
      'Pharmacology and Toxicology',
      'Pharmaceutical Microbiology and Biotechnology',
    ],
  },
  {
    faculty: 'Faculty of Humanities',
    departments: [
      'English and Literary Studies',
      'History and International Relations',
      'Religion and Intercultural Studies',
      'Theatre Arts',
    ],
  },
  {
    faculty: 'Faculty of Social Sciences',
    departments: [
      'Economics',
      'Political Science and Diplomacy',
      'Mass Communication',
      'Peace and Conflict Studies',
    ],
  },
  {
    faculty: 'Faculty of Engineering',
    departments: [
      'Electrical and Electronic Engineering',
      'Computer Engineering',
    ],
  },
  {
    faculty: 'Faculty of Health Sciences',
    departments: [
      'Medical Laboratory Sciences',
      'Nursing Sciences',
    ],
  },
  {
    faculty: 'Faculty of Education',
    departments: [
      'Arts and Social Science Education',
      'Science Education',
      'Educational Foundations',
      'Guidance and Counselling',
    ],
  },
  {
    faculty: 'Ecclesiastical Faculty of Theology',
    departments: [
      'Theology',
    ],
  },
  {
    faculty: 'Ecclesiastical Faculty of Philosophy',
    departments: [
      'Philosophy',
    ],
  },
  {
    faculty: 'Faculty of Computing',
    departments: [
      'Computer and Information Technology',
      'Software Engineering',
    ],
  },
] as const;

export const OTHER_DEPARTMENT_VALUE = 'Other / Not Listed';

/** Flat list of all 42 pre-defined department names */
export const ALL_DEPARTMENTS: readonly string[] = ACADEMIC_STRUCTURE.flatMap(
  (group) => group.departments
);

/** Pre-formatted grouped options for DropdownSelect menus */
export const DEPARTMENT_DROPDOWN_GROUPS = ACADEMIC_STRUCTURE.map((group) => ({
  label: group.faculty,
  options: group.departments.map((dept) => ({ value: dept, label: dept })),
}));

/**
 * Returns an extra option entry if the user's current department is a custom value
 * outside the 42 predefined departments.
 */
export function getCustomDepartmentOptions(currentDepartment?: string) {
  const trimmed = currentDepartment?.trim();
  if (!trimmed || trimmed === OTHER_DEPARTMENT_VALUE || isPredefinedDepartment(trimmed)) {
    return [];
  }
  return [{ value: trimmed, label: trimmed }];
}

/**
 * Resolves the actual department name to be stored or submitted.
 * - If "Other / Not Listed" is selected, returns the trimmed custom department.
 * - Otherwise returns the selected department string.
 */
export function resolveEffectiveDepartment(
  departmentSelection: string,
  customDepartment?: string
): string {
  if (departmentSelection === OTHER_DEPARTMENT_VALUE) {
    return customDepartment?.trim() || '';
  }
  return departmentSelection.trim();
}

/**
 * Checks whether a given department name is among the predefined 42 departments.
 */
export function isPredefinedDepartment(departmentName: string): boolean {
  return ALL_DEPARTMENTS.includes(departmentName);
}
