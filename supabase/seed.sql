-- ==============================================================================
-- VunaChemistry - Seed Data
-- ==============================================================================

-- 1. Insert Veritas University Abuja
INSERT INTO public.universities (id, name, slug, enabled)
VALUES ('00000000-0000-0000-0000-000000000001', 'Veritas University Abuja', 'veritas-abuja', true)
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert Departments
INSERT INTO public.departments (id, university_id, name)
VALUES 
    ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 'Mass Communication'),
    ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 'Computer Science'),
    ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000001', 'Law'),
    ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000001', 'Economics')
ON CONFLICT DO NOTHING;

-- 3. Insert Interests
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
