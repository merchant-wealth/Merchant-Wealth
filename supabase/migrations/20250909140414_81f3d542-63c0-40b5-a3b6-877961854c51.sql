-- Tighten admin_users access and denormalize author username

-- 1) Remove overly permissive/unused policy and restrict access to service role only
DROP POLICY IF EXISTS "Admin users can view their own record" ON public.admin_users;

-- Ensure RLS enabled (already enabled earlier but safe to repeat)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Only service role (edge functions) can perform any action on admin_users
DROP POLICY IF EXISTS "Service role can manage admin_users" ON public.admin_users;
CREATE POLICY "Service role can manage admin_users"
ON public.admin_users
FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');

-- 2) Add author_username to blogs to avoid public joins to admin_users
ALTER TABLE public.blogs
ADD COLUMN IF NOT EXISTS author_username TEXT;

-- Backfill author_username for existing rows (safe for public reads)
UPDATE public.blogs b
SET author_username = u.username
FROM public.admin_users u
WHERE b.author_id = u.id AND (b.author_username IS NULL OR b.author_username = '');

-- 3) Keep existing blogs RLS (public can read published)
-- (No change needed here)