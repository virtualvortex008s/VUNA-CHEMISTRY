-- ==============================================================================
-- VunaChemistry - Supabase Database Schema, Functions & RLS Policies
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. UNIVERSITIES & DEPARTMENTS
CREATE TABLE IF NOT EXISTS public.universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. PUBLIC PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    university_id UUID REFERENCES public.universities(id),
    department_id UUID REFERENCES public.departments(id),
    gender TEXT CHECK (gender IN ('Woman', 'Man', 'Non-binary', 'Prefer not to say')),
    bio TEXT CHECK (length(bio) <= 300),
    onboarding_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. PRIVATE ACCOUNT DATA (Separated for security)
CREATE TABLE IF NOT EXISTS public.account_private (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    date_of_birth DATE NOT NULL,
    age_confirmed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    conduct_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. USER SETTINGS
CREATE TABLE IF NOT EXISTS public.user_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    discoverable BOOLEAN NOT NULL DEFAULT true,
    match_notifications BOOLEAN NOT NULL DEFAULT true,
    interested_in TEXT NOT NULL DEFAULT 'Man' CHECK (interested_in IN ('Woman', 'Man')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. ACCOUNT STATUS & MODERATION
CREATE TABLE IF NOT EXISTS public.account_status (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deletion_pending', 'deleted')),
    reason TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. USER ROLES (Separated from profile to prevent privilege escalation)
CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'moderator', 'admin')),
    PRIMARY KEY (user_id, role)
);

-- 7. PROFILE PHOTOS (Single primary photo initially)
CREATE TABLE IF NOT EXISTS public.profile_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    position INT NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure only one primary photo per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_profile_photos_single_primary 
    ON public.profile_photos (user_id) 
    WHERE is_primary = true;

-- 8. INTERESTS & PROFILE INTERESTS
CREATE TABLE IF NOT EXISTS public.interests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.profile_interests (
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    interest_id UUID NOT NULL REFERENCES public.interests(id) ON DELETE CASCADE,
    PRIMARY KEY (profile_id, interest_id)
);

-- 9. PROFILE DECISIONS (Like / Pass)
CREATE TABLE IF NOT EXISTS public.profile_decisions (
    actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    target_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('like', 'pass')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (actor_id, target_id),
    CHECK (actor_id <> target_id)
);

-- 10. MATCHES (Canonical pair ordering user_low_id < user_high_id)
CREATE TABLE IF NOT EXISTS public.matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_low_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user_high_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked', 'ended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ,
    CHECK (user_low_id < user_high_id),
    UNIQUE (user_low_id, user_high_id)
);

-- 11. MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    body TEXT NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 1000),
    client_message_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (sender_id, client_message_id)
);

-- 12. BLOCKS
CREATE TABLE IF NOT EXISTS public.blocks (
    blocker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    blocked_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (blocker_id, blocked_id),
    CHECK (blocker_id <> blocked_id)
);

-- 13. REPORTS & MODERATION ACTIONS
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reported_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
    reason TEXT NOT NULL CHECK (reason IN ('Inappropriate behavior', 'Fake profile or impersonation', 'Harassment', 'Safety concern')),
    details TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.moderation_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    moderator_id UUID NOT NULL REFERENCES auth.users(id),
    target_user_id UUID NOT NULL REFERENCES auth.users(id),
    report_id UUID REFERENCES public.reports(id),
    action TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('match', 'message', 'system')),
    match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE & INTEGRITY
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding ON public.profiles (onboarding_completed_at);
CREATE INDEX IF NOT EXISTS idx_decisions_target ON public.profile_decisions (target_id, decision);
CREATE INDEX IF NOT EXISTS idx_matches_participants ON public.matches (user_low_id, user_high_id, status);
CREATE INDEX IF NOT EXISTS idx_messages_match ON public.messages (match_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_blocks_lookup ON public.blocks (blocker_id, blocked_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications (recipient_id, read_at);

-- ==============================================================================
-- HELPER FUNCTIONS & ATOMIC MUTUAL MATCHING
-- ==============================================================================

-- Check if a user is an admin or moderator
CREATE OR REPLACE FUNCTION public.is_admin_or_moderator(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles 
        WHERE user_id = user_uuid AND role IN ('admin', 'moderator')
    );
$$;

-- Atomic decision recording with reciprocal like detection and concurrency locking
CREATE OR REPLACE FUNCTION public.record_profile_decision(
    p_target_id UUID,
    p_decision TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_actor_id UUID;
    v_low_id UUID;
    v_high_id UUID;
    v_reciprocal_like BOOLEAN := false;
    v_match_id UUID := NULL;
    v_match_created BOOLEAN := false;
    v_actor_status TEXT;
    v_target_status TEXT;
    v_is_blocked BOOLEAN;
BEGIN
    v_actor_id := auth.uid();
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    IF v_actor_id = p_target_id THEN
        RAISE EXCEPTION 'Cannot record decision on oneself';
    END IF;

    IF p_decision NOT IN ('like', 'pass') THEN
        RAISE EXCEPTION 'Invalid decision type';
    END IF;

    -- Verify actor account status
    SELECT status INTO v_actor_status FROM public.account_status WHERE user_id = v_actor_id;
    IF v_actor_status = 'suspended' THEN
        RAISE EXCEPTION 'Account is suspended';
    END IF;

    -- Check if either user has blocked the other
    SELECT EXISTS (
        SELECT 1 FROM public.blocks 
        WHERE (blocker_id = v_actor_id AND blocked_id = p_target_id)
           OR (blocker_id = p_target_id AND blocked_id = v_actor_id)
    ) INTO v_is_blocked;

    IF v_is_blocked THEN
        RAISE EXCEPTION 'Cannot interact with a blocked profile';
    END IF;

    -- Upsert decision
    INSERT INTO public.profile_decisions (actor_id, target_id, decision, updated_at)
    VALUES (v_actor_id, p_target_id, p_decision, now())
    ON CONFLICT (actor_id, target_id)
    DO UPDATE SET decision = EXCLUDED.decision, updated_at = now();

    -- If decision is 'like', check for reciprocal like
    IF p_decision = 'like' THEN
        SELECT EXISTS (
            SELECT 1 FROM public.profile_decisions
            WHERE actor_id = p_target_id AND target_id = v_actor_id AND decision = 'like'
        ) INTO v_reciprocal_like;

        IF v_reciprocal_like THEN
            -- Canonical pair order
            IF v_actor_id < p_target_id THEN
                v_low_id := v_actor_id;
                v_high_id := p_target_id;
            ELSE
                v_low_id := p_target_id;
                v_high_id := v_actor_id;
            END IF;

            -- Insert match atomically
            INSERT INTO public.matches (user_low_id, user_high_id, status)
            VALUES (v_low_id, v_high_id, 'active')
            ON CONFLICT (user_low_id, user_high_id) 
            DO UPDATE SET status = 'active'
            RETURNING id INTO v_match_id;

            v_match_created := true;

            -- Create notifications
            INSERT INTO public.notifications (recipient_id, type, match_id)
            VALUES (v_actor_id, 'match', v_match_id),
                   (p_target_id, 'match', v_match_id)
            ON CONFLICT DO NOTHING;
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'match_created', v_match_created,
        'match_id', v_match_id
    );
END;
$$;

-- Report and block workflow
CREATE OR REPLACE FUNCTION public.submit_report_and_block(
    p_reported_user_id UUID,
    p_reason TEXT,
    p_details TEXT DEFAULT NULL,
    p_match_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_reporter_id UUID;
    v_report_id UUID;
BEGIN
    v_reporter_id := auth.uid();
    IF v_reporter_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    IF v_reporter_id = p_reported_user_id THEN
        RAISE EXCEPTION 'Cannot report yourself';
    END IF;

    -- Insert report
    INSERT INTO public.reports (reporter_id, reported_user_id, match_id, reason, details)
    VALUES (v_reporter_id, p_reported_user_id, p_match_id, p_reason, p_details)
    RETURNING id INTO v_report_id;

    -- Automatically block user
    INSERT INTO public.blocks (blocker_id, blocked_id)
    VALUES (v_reporter_id, p_reported_user_id)
    ON CONFLICT (blocker_id, blocked_id) DO NOTHING;

    -- Deactivate any active match between them
    UPDATE public.matches
    SET status = 'blocked', ended_at = now()
    WHERE (user_low_id = LEAST(v_reporter_id, p_reported_user_id) 
       AND user_high_id = GREATEST(v_reporter_id, p_reported_user_id));

    RETURN v_report_id;
END;
$$;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. Universities & Departments: readable by everyone
CREATE POLICY "Universities are readable by all" ON public.universities FOR SELECT USING (true);
CREATE POLICY "Departments are readable by all" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Interests are readable by all" ON public.interests FOR SELECT USING (true);

-- 2. Profiles:
-- Users can read profiles that are onboarding-completed, discoverable, active, and not blocked
CREATE POLICY "Profiles readable if discoverable and not blocked" ON public.profiles FOR SELECT USING (
    id = auth.uid()
    OR (
        onboarding_completed_at IS NOT NULL
        AND EXISTS (
            SELECT 1 FROM public.account_status WHERE user_id = profiles.id AND status = 'active'
        )
        AND NOT EXISTS (
            SELECT 1 FROM public.blocks WHERE (blocker_id = auth.uid() AND blocked_id = profiles.id)
                                           OR (blocker_id = profiles.id AND blocked_id = auth.uid())
        )
        AND (
            EXISTS (SELECT 1 FROM public.user_settings WHERE user_id = profiles.id AND discoverable = true)
            OR EXISTS (
                SELECT 1 FROM public.matches 
                WHERE (user_low_id = LEAST(auth.uid(), profiles.id) AND user_high_id = GREATEST(auth.uid(), profiles.id))
            )
        )
    )
);

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid());

-- 3. Account Private Data: strictly owner only
CREATE POLICY "Users read own private account" ON public.account_private FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users insert own private account" ON public.account_private FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own private account" ON public.account_private FOR UPDATE USING (user_id = auth.uid());

-- 4. User Settings: strictly owner only
CREATE POLICY "Users access own settings" ON public.user_settings FOR ALL USING (user_id = auth.uid());

-- 5. Account Status: users read own status; admins read all
CREATE POLICY "Users read own status" ON public.account_status FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin_or_moderator(auth.uid())
);
CREATE POLICY "Only admins update status" ON public.account_status FOR UPDATE USING (
    public.is_admin_or_moderator(auth.uid())
);

-- 6. User Roles: read own role or admin
CREATE POLICY "Users read own role" ON public.user_roles FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin_or_moderator(auth.uid())
);

-- 7. Profile Photos: readable according to profile visibility, manageable by owner
CREATE POLICY "Photos readable if profile visible" ON public.profile_photos FOR SELECT USING (
    user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = profile_photos.user_id
    )
);
CREATE POLICY "Users manage own photos" ON public.profile_photos FOR ALL USING (user_id = auth.uid());

-- 8. Profile Interests: readable with profile, owner manageable
CREATE POLICY "Profile interests readable by all" ON public.profile_interests FOR SELECT USING (true);
CREATE POLICY "Users manage own profile interests" ON public.profile_interests FOR ALL USING (profile_id = auth.uid());

-- 9. Decisions: actor only
CREATE POLICY "Users access own decisions" ON public.profile_decisions FOR ALL USING (actor_id = auth.uid());

-- 10. Matches: participants only
CREATE POLICY "Match participants access match" ON public.matches FOR SELECT USING (
    auth.uid() IN (user_low_id, user_high_id)
);

-- 11. Messages: active match participants only
CREATE POLICY "Match participants view messages" ON public.messages FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.matches 
        WHERE id = messages.match_id 
          AND status = 'active'
          AND auth.uid() IN (user_low_id, user_high_id)
    )
);

CREATE POLICY "Sender inserts messages in active match" ON public.messages FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
        SELECT 1 FROM public.matches 
        WHERE id = messages.match_id 
          AND status = 'active'
          AND auth.uid() IN (user_low_id, user_high_id)
    )
);

-- 12. Blocks: blocker access
CREATE POLICY "Users manage own blocks" ON public.blocks FOR ALL USING (blocker_id = auth.uid());

-- 13. Reports: reporter submits, admin/moderator reads and manages
CREATE POLICY "Users insert reports" ON public.reports FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Admins manage reports" ON public.reports FOR ALL USING (public.is_admin_or_moderator(auth.uid()));

-- 14. Notifications: recipient access
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (recipient_id = auth.uid());
