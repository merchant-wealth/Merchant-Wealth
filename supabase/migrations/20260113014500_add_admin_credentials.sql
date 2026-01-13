-- Enable pgcrypto extension for hashing (still good to have, though we use pre-calc hash here)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create admin_users table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for admin_users
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create policy for admin_users (safely handling if it already exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'admin_users' AND policyname = 'Admin users can view their own record'
  ) THEN
    CREATE POLICY "Admin users can view their own record" 
    ON public.admin_users 
    FOR SELECT 
    USING (auth.uid()::text = id::text);
  END IF;
END $$;

-- Create admin_sessions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_user_id UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  session_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for admin_sessions
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-- Create policy for admin_sessions
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'admin_sessions' AND policyname = 'Service role can manage sessions'
  ) THEN
    CREATE POLICY "Service role can manage sessions" 
    ON public.admin_sessions 
    FOR ALL 
    USING (auth.role() = 'service_role');
  END IF;
END $$;

-- Update or Insert 'merchantwealth.admin' with PRE-CALCULATED BCRYPT HASH
-- Hash generated via bcryptjs (same lib as Edge Function) for 'MerchantWealth2001@'
-- Hash: $2b$10$MY0Xq7Bogzwfw7XAYSGOPuRKBklf0rXGjmZVSr8fNf5qfqnbB4Hha
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.admin_users WHERE username = 'merchantwealth.admin') THEN
        UPDATE public.admin_users
        SET 
            password_hash = '$2b$10$MY0Xq7Bogzwfw7XAYSGOPuRKBklf0rXGjmZVSr8fNf5qfqnbB4Hha',
            role = 'admin',
            is_active = true,
            updated_at = now()
        WHERE username = 'merchantwealth.admin';
    ELSE
        INSERT INTO public.admin_users (username, password_hash, role, is_active)
        VALUES (
            'merchantwealth.admin', 
            '$2b$10$MY0Xq7Bogzwfw7XAYSGOPuRKBklf0rXGjmZVSr8fNf5qfqnbB4Hha', 
            'admin', 
            true
        );
    END IF;
END $$;
