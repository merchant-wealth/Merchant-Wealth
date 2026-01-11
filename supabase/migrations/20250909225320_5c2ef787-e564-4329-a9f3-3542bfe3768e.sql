-- Create risk assessment responses table
CREATE TABLE public.risk_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  age_group TEXT NOT NULL,
  financial_goal TEXT NOT NULL,
  investment_horizon TEXT NOT NULL,
  market_loss_reaction TEXT NOT NULL,
  expected_returns TEXT NOT NULL,
  income_stability TEXT NOT NULL,
  investment_portion TEXT NOT NULL,
  emergency_fund BOOLEAN NOT NULL,
  investment_experience TEXT NOT NULL,
  preferred_products TEXT[] NOT NULL,
  risk_score INTEGER NOT NULL,
  risk_category TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since this is a lead generation form)
CREATE POLICY "Anyone can submit risk assessments" 
ON public.risk_assessments 
FOR INSERT 
WITH CHECK (true);

-- Admin/service role can view all assessments
CREATE POLICY "Service role can view all risk assessments" 
ON public.risk_assessments 
FOR SELECT 
USING (auth.role() = 'service_role');

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_risk_assessments_updated_at
BEFORE UPDATE ON public.risk_assessments
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();