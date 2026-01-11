-- Add user_id column to risk_assessments table
ALTER TABLE public.risk_assessments 
ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Update RLS policies to allow users to view and update their own risk assessments
DROP POLICY IF EXISTS "Users can view their own risk assessments" ON public.risk_assessments;
DROP POLICY IF EXISTS "Users can update their own risk assessments" ON public.risk_assessments;

CREATE POLICY "Users can view their own risk assessments" 
ON public.risk_assessments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own risk assessments" 
ON public.risk_assessments 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own risk assessments" 
ON public.risk_assessments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);