-- Remove the overly permissive anonymous INSERT policy
DROP POLICY IF EXISTS "Anyone can submit risk assessments" ON public.risk_assessments;

-- The existing "Users can insert their own risk assessments" policy remains,
-- which only allows authenticated users to insert with their own user_id