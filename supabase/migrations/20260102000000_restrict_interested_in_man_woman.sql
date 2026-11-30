-- ==============================================================================
-- Restrict user_settings.interested_in to 'Woman' and 'Man' only
-- ==============================================================================

-- Migrate any legacy 'Everyone' (or unexpected) rows based on profile gender
UPDATE public.user_settings AS us
SET interested_in = CASE
    WHEN p.gender = 'Man' THEN 'Woman'
    ELSE 'Man'
END,
updated_at = now()
FROM public.profiles AS p
WHERE p.id = us.user_id
  AND us.interested_in NOT IN ('Woman', 'Man');

UPDATE public.user_settings
SET interested_in = 'Man',
    updated_at = now()
WHERE interested_in NOT IN ('Woman', 'Man');

ALTER TABLE public.user_settings
    ALTER COLUMN interested_in SET DEFAULT 'Man';

ALTER TABLE public.user_settings
    DROP CONSTRAINT IF EXISTS user_settings_interested_in_check;

ALTER TABLE public.user_settings
    ADD CONSTRAINT user_settings_interested_in_check
    CHECK (interested_in IN ('Woman', 'Man'));
