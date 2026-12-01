-- Secure profile visibility checks without exposing private settings or status.

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.can_view_profile(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
    SELECT
        auth.uid() IS NOT NULL
        AND p_profile_id <> auth.uid()
        AND EXISTS (
            SELECT 1
            FROM public.profiles p
            JOIN public.account_status s
                ON s.user_id = p.id
            JOIN public.user_settings us
                ON us.user_id = p.id
            WHERE p.id = p_profile_id
              AND p.onboarding_completed_at IS NOT NULL
              AND s.status = 'active'
              AND (
                  us.discoverable = true
                  OR EXISTS (
                      SELECT 1
                      FROM public.matches m
                      WHERE m.status = 'active'
                        AND m.user_low_id = LEAST(auth.uid(), p_profile_id)
                        AND m.user_high_id = GREATEST(auth.uid(), p_profile_id)
                  )
              )
              AND NOT EXISTS (
                  SELECT 1
                  FROM public.blocks b
                  WHERE (b.blocker_id = auth.uid() AND b.blocked_id = p_profile_id)
                     OR (b.blocker_id = p_profile_id AND b.blocked_id = auth.uid())
              )
        );
$$;

REVOKE ALL ON FUNCTION private.can_view_profile(UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION private.can_view_profile(UUID)
TO authenticated;

DROP POLICY IF EXISTS "Profiles readable if discoverable and not blocked"
ON public.profiles;

CREATE POLICY "Profiles readable if discoverable and not blocked"
ON public.profiles
FOR SELECT
USING (
    id = auth.uid()
    OR private.can_view_profile(id)
);
