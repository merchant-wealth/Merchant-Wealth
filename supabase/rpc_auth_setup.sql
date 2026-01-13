-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-------------------------------------------------------------------------------
-- 1. Helper: Ensure Tables Exist
-------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_user_id UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  session_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS (Optional for RPCs but good practice)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-------------------------------------------------------------------------------
-- 2. Refactor Admin Password to be pgcrypto compatible
-------------------------------------------------------------------------------
-- We reset the password using pgcrypto's crypt() to ensure the RPC can verify it.
-- Password: MerchantWealth2001@
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM public.admin_users WHERE username = 'merchantwealth.admin') THEN
        UPDATE public.admin_users
        SET password_hash = crypt('MerchantWealth2001@', gen_salt('bf'))
        WHERE username = 'merchantwealth.admin';
    ELSE
        INSERT INTO public.admin_users (username, password_hash, role, is_active)
        VALUES ('merchantwealth.admin', crypt('MerchantWealth2001@', gen_salt('bf')), 'admin', true);
    END IF;
END $$;


-------------------------------------------------------------------------------
-- 3. RPC Function: ADMIN LOGIN
-------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_login(p_username TEXT, p_password TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with privileges of the creator (bypassing RLS)
AS $$
DECLARE
  v_user admin_users%ROWTYPE;
  v_token TEXT;
  v_match BOOLEAN;
BEGIN
  -- 1. Find user
  SELECT * INTO v_user FROM admin_users 
  WHERE username = p_username AND is_active = true;

  IF v_user IS NULL THEN
     RETURN json_build_object('success', false, 'error', 'Invalid credentials');
  END IF;

  -- 2. Verify Password using pgcrypto
  v_match := (v_user.password_hash = crypt(p_password, v_user.password_hash));
  
  IF v_match IS NOT TRUE THEN
     RETURN json_build_object('success', false, 'error', 'Invalid credentials');
  END IF;

  -- 3. Create Session
  v_token := encode(gen_random_bytes(32), 'hex');
  
  INSERT INTO admin_sessions (admin_user_id, session_token, expires_at)
  VALUES (v_user.id, v_token, now() + interval '24 hours');

  -- 4. Return Success
  RETURN json_build_object(
    'success', true,
    'token', v_token,
    'user', json_build_object(
      'id', v_user.id,
      'username', v_user.username,
      'role', v_user.role
    )
  );
END;
$$;


-------------------------------------------------------------------------------
-- 4. RPC Function: VERIFY SESSION
-------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_verify_session(p_token TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_session RECORD;
BEGIN
  -- Join session with user
  SELECT s.*, u.username, u.role, u.is_active
  INTO v_session
  FROM admin_sessions s
  JOIN admin_users u ON s.admin_user_id = u.id
  WHERE s.session_token = p_token
  AND s.expires_at > now();

  IF v_session IS NULL OR v_session.is_active IS NOT TRUE THEN
     RETURN json_build_object('success', false, 'error', 'Invalid or expired session');
  END IF;

  RETURN json_build_object(
    'success', true,
    'user', json_build_object(
      'id', v_session.admin_user_id,
      'username', v_session.username,
      'role', v_session.role
    )
  );
END;
$$;

-------------------------------------------------------------------------------
-- 5. RPC Function: LOGOUT
-------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_logout(p_token TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM admin_sessions WHERE session_token = p_token;
  RETURN json_build_object('success', true);
END;
$$;
