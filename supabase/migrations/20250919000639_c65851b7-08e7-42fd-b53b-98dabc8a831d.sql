-- Create client goals table
CREATE TABLE public.client_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  goal_name TEXT NOT NULL,
  target_amount DECIMAL(15,2) NOT NULL,
  target_year INTEGER NOT NULL,
  current_corpus DECIMAL(15,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create client recommendations table
CREATE TABLE public.client_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  recommendation_text TEXT NOT NULL,
  recommendation_type TEXT NOT NULL DEFAULT 'general',
  priority INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create yearly reviews table
CREATE TABLE public.yearly_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  review_year INTEGER NOT NULL,
  review_title TEXT NOT NULL,
  review_content TEXT NOT NULL,
  pdf_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, review_year)
);

-- Enable Row Level Security
ALTER TABLE public.client_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yearly_reviews ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for client_goals
CREATE POLICY "Users can view their own goals" 
ON public.client_goals 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals" 
ON public.client_goals 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" 
ON public.client_goals 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all goals" 
ON public.client_goals 
FOR ALL 
USING (has_role(auth.uid(), 'admin'));

-- Create RLS policies for client_recommendations
CREATE POLICY "Users can view their own recommendations" 
ON public.client_recommendations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all recommendations" 
ON public.client_recommendations 
FOR ALL 
USING (has_role(auth.uid(), 'admin'));

-- Create RLS policies for yearly_reviews
CREATE POLICY "Users can view their own reviews" 
ON public.yearly_reviews 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all reviews" 
ON public.yearly_reviews 
FOR ALL 
USING (has_role(auth.uid(), 'admin'));

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_client_goals_updated_at
BEFORE UPDATE ON public.client_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_client_recommendations_updated_at
BEFORE UPDATE ON public.client_recommendations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_yearly_reviews_updated_at
BEFORE UPDATE ON public.yearly_reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();