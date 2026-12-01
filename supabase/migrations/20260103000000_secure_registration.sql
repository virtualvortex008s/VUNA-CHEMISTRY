-- ==============================================================================
-- VunaChemistry: Secure registration and department support
-- ==============================================================================

-- Preserve custom department names without polluting the shared department list.
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS department_name TEXT;

-- Prevent duplicate department names within the same university.
CREATE UNIQUE INDEX IF NOT EXISTS idx_departments_university_name
ON public.departments (university_id, lower(name));

-- ==============================================================================
-- SECURE AUTH USER BOOTSTRAP
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_name TEXT;
    v_dob_text TEXT;
    v_dob DATE;
    v_gender TEXT;
    v_interested_in TEXT;
    v_university_input TEXT;
    v_department_input TEXT;
    v_university_id UUID;
    v_department_id UUID;
BEGIN
    -- Required identity information.
    v_name := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'name'), '');

    IF v_name IS NULL OR LENGTH(v_name) > 80 THEN
        RAISE EXCEPTION 'A valid name is required';
    END IF;

    -- Require explicit age and conduct confirmations.
    IF LOWER(COALESCE(NEW.raw_user_meta_data ->> 'age_confirmed', 'false'))
       NOT IN ('true', '1') THEN
        RAISE EXCEPTION 'Age confirmation is required';
    END IF;

    IF LOWER(COALESCE(NEW.raw_user_meta_data ->> 'conduct_accepted', 'false'))
       NOT IN ('true', '1') THEN
        RAISE EXCEPTION 'Acceptance of the community guidelines is required';
    END IF;

    -- Validate date of birth independently of frontend validation.
    v_dob_text := NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'date_of_birth'), '');

    IF v_dob_text IS NULL THEN
        RAISE EXCEPTION 'Date of birth is required';
    END IF;

    BEGIN
        v_dob := v_dob_text::DATE;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'A valid date of birth is required';
    END;

    IF v_dob > (CURRENT_DATE - INTERVAL '18 years')::DATE THEN
        RAISE EXCEPTION 'You must be at least 18 years old to join VunaChemistry';
    END IF;

    -- Validate profile gender.
    v_gender := NEW.raw_user_meta_data ->> 'gender';

    IF v_gender IS NULL OR v_gender NOT IN ('Woman', 'Man', 'Non-binary', 'Prefer not to say') THEN
        RAISE EXCEPTION 'A valid gender selection is required';
    END IF;

    -- Validate discovery preference.
    v_interested_in := NEW.raw_user_meta_data ->> 'interested_in';

    IF v_interested_in IS NULL OR v_interested_in NOT IN ('Woman', 'Man') THEN
        RAISE EXCEPTION 'A valid discovery preference is required';
    END IF;

    -- Resolve the university using its ID, slug, or name.
    v_university_input := NULLIF(
        BTRIM(COALESCE(
            NEW.raw_user_meta_data ->> 'university_id',
            NEW.raw_user_meta_data ->> 'university'
        )),
        ''
    );

    IF v_university_input IS NULL THEN
        RAISE EXCEPTION 'University is required';
    END IF;

    SELECT id
    INTO v_university_id
    FROM public.universities
    WHERE enabled = TRUE
      AND (
          id::TEXT = v_university_input
          OR LOWER(slug) = LOWER(v_university_input)
          OR LOWER(name) = LOWER(v_university_input)
          OR LOWER(name) LIKE LOWER(v_university_input) || '%'
      )
    ORDER BY
        CASE
            WHEN LOWER(name) = LOWER(v_university_input) THEN 0
            WHEN LOWER(slug) = LOWER(v_university_input) THEN 1
            ELSE 2
        END
    LIMIT 1;

    IF v_university_id IS NULL THEN
        RAISE EXCEPTION 'The selected university is not available';
    END IF;

    -- Resolve a predefined department, or preserve it as a private custom label.
    v_department_input := NULLIF(
        BTRIM(NEW.raw_user_meta_data ->> 'department'),
        ''
    );

    IF v_department_input IS NULL OR LENGTH(v_department_input) > 100 THEN
        RAISE EXCEPTION 'A valid department is required';
    END IF;

    SELECT id
    INTO v_department_id
    FROM public.departments
    WHERE university_id = v_university_id
      AND LOWER(name) = LOWER(v_department_input)
    LIMIT 1;

    -- Create all account records in the same transaction as auth.users.
    INSERT INTO public.account_private (
        user_id,
        date_of_birth,
        age_confirmed_at,
        conduct_accepted_at
    )
    VALUES (
        NEW.id,
        v_dob,
        NOW(),
        NOW()
    );

    INSERT INTO public.user_settings (
        user_id,
        discoverable,
        match_notifications,
        interested_in
    )
    VALUES (
        NEW.id,
        TRUE,
        TRUE,
        v_interested_in
    );

    INSERT INTO public.account_status (user_id, status)
    VALUES (NEW.id, 'active');

    -- Never accept a role from user-supplied metadata.
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user');

    INSERT INTO public.profiles (
        id,
        display_name,
        university_id,
        department_id,
        department_name,
        gender,
        bio,
        onboarding_completed_at
    )
    VALUES (
        NEW.id,
        v_name,
        v_university_id,
        v_department_id,
        CASE WHEN v_department_id IS NULL THEN v_department_input ELSE NULL END,
        v_gender,
        '',
        NULL
    );

    RETURN NEW;
END;
$$;

-- Recreate the trigger safely.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Prevent direct invocation of the privileged trigger function.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM authenticated;
