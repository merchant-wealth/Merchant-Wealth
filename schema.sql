-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PROFILES TABLE (Extends auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone."
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile."
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile."
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- TRIGGER: Create profile on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email, 'user');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- BLOGS TABLE
CREATE TABLE public.blogs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL, -- Rich text HTML
  short_description TEXT,
  thumbnail_url TEXT,
  is_published BOOLEAN DEFAULT false,
  author_uuid UUID REFERENCES auth.users(id), -- Link to actual user if needed
  author_username TEXT, -- Display name snapshot
  meta_title TEXT,
  meta_description TEXT,
  meta_keywords TEXT,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for Blogs
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published blogs are viewable by everyone."
  ON public.blogs FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admins have full access to blogs."
  ON public.blogs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RISK ASSESSMENTS TABLE
CREATE TABLE public.risk_assessments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id), -- Can be null for guest assessments if desired, but code implies auth
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  
  -- Assessment Answers
  age_group TEXT,
  financial_goal TEXT,
  investment_horizon TEXT,
  market_loss_reaction TEXT,
  expected_returns TEXT,
  income_stability TEXT,
  investment_portion TEXT,
  emergency_fund BOOLEAN,
  investment_experience TEXT,
  preferred_products TEXT[], -- Array of strings
  
  -- Results
  risk_score INTEGER,
  risk_category TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for Risk Assessments
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their own assessments."
  ON public.risk_assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create assessments."
  ON public.risk_assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all assessments."
  ON public.risk_assessments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );
  
-- CLIENT GOALS TABLE
CREATE TABLE public.client_goals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  goal_name TEXT NOT NULL,
  target_amount NUMERIC NOT NULL,
  target_year INTEGER NOT NULL,
  current_corpus NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.client_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own goals" ON public.client_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all goals" ON public.client_goals FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- CLIENT RECOMMENDATIONS TABLE
CREATE TABLE public.client_recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  recommendation_text TEXT NOT NULL,
  recommendation_type TEXT NOT NULL, -- 'portfolio', 'goal', etc.
  priority INTEGER DEFAULT 2, -- 1: High, 2: Medium, 3: Low
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.client_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own recommendations" ON public.client_recommendations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage recommendations" ON public.client_recommendations FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- YEARLY REVIEWS TABLE
CREATE TABLE public.yearly_reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  review_year INTEGER NOT NULL,
  review_title TEXT NOT NULL,
  review_content TEXT,
  pdf_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.yearly_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reviews" ON public.yearly_reviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage reviews" ON public.yearly_reviews FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));


-- STORAGE BUCKETS (Optional, for Blog Thumbnails)
-- insert into storage.buckets (id, name) values ('blog-images', 'blog-images');
-- create policy "Public Access" on storage.objects for select using ( bucket_id = 'blog-images' );
-- create policy "Admin Upload" on storage.objects for insert using ( bucket_id = 'blog-images' and exists (select 1 from profiles where id = auth.uid() and role = 'admin') );


-- ==============================================================================
-- 1. SETUP INSTRUCTIONS (Run this SQL in Supabase SQL Editor)
-- ==============================================================================
-- The schema above creates the necessary tables and policies.

-- ==============================================================================
-- 2. ADMIN USER SETUP
-- ==============================================================================
-- Since Supabase handles passwords securely (hashing), you cannot simply insert 
-- 'admin'/'admin' via SQL. Follow these steps:

-- A. Go to your Site -> Sign Up page and create an account with:
--    Email: admin@admin.com
--    Password: admin

-- B. Then, run this SQL command to grant that user Admin privileges:
--    UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@admin.com';
-- ==============================================================================
