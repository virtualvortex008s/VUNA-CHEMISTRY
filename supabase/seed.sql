-- ==============================================================================
-- VunaChemistry - Seed Data
-- Safe to run repeatedly after applying all migrations.
-- ==============================================================================

-- 1. Insert Veritas University Abuja
INSERT INTO public.universities (id, name, slug, enabled)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Veritas University Abuja',
    'veritas-abuja',
    true
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert all 42 departments from src/lib/departments.ts.
-- Existing IDs are preserved; new departments receive generated UUIDs.
INSERT INTO public.departments (id, university_id, name)
VALUES
    ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000001', 'Law'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Public and International Law'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Accounting'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Business Administration'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Finance'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Public Administration'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Entrepreneurship'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Marketing'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Medicine and Surgery'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Microbiology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pure and Applied Chemistry'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pure and Applied Physics'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Biochemistry'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Mathematics'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Biotechnology and Environmental Biology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmacy'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmaceutics and Pharmaceutical Technology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Clinical Pharmacy'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmaceutical and Medicinal Chemistry'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmacognosy'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmacology and Toxicology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Pharmaceutical Microbiology and Biotechnology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'English and Literary Studies'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'History and International Relations'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Religion and Intercultural Studies'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Theatre Arts'),
    ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000001', 'Economics'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Political Science and Diplomacy'),
    ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 'Mass Communication'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Peace and Conflict Studies'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Electrical and Electronic Engineering'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Computer Engineering'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Medical Laboratory Sciences'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Nursing Sciences'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Arts and Social Science Education'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Science Education'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Educational Foundations'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Guidance and Counselling'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Theology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Philosophy'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Computer and Information Technology'),
    (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Software Engineering'),
    ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 'Computer Science')
ON CONFLICT DO NOTHING;

-- 3. Insert interests
INSERT INTO public.interests (name)
VALUES
    ('Music'),
    ('Art & design'),
    ('Food adventures'),
    ('Faith'),
    ('Travel'),
    ('Movies'),
    ('Reading'),
    ('Football')
ON CONFLICT (name) DO NOTHING;
