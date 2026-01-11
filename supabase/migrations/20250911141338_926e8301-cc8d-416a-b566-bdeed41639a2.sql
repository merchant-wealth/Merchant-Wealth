-- Priority 2: Enhanced Admin Security - Reduce session expiry time
-- Update admin session expiry to 8 hours instead of 24 hours

-- Update existing sessions to have shorter expiry
UPDATE public.admin_sessions 
SET expires_at = created_at + INTERVAL '8 hours'
WHERE expires_at > created_at + INTERVAL '8 hours';

-- Priority 3: Database Hardening - Move extensions out of public schema
-- Note: This needs to be done carefully and some extensions may be required

-- Create a dedicated extensions schema
CREATE SCHEMA IF NOT EXISTS extensions;

-- Grant usage on extensions schema
GRANT USAGE ON SCHEMA extensions TO public;

-- Priority 4: Application Security Enhancements
-- Add rate limiting table for authentication attempts
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier TEXT NOT NULL, -- IP address or username
  attempt_type TEXT NOT NULL, -- 'login', 'signup', etc.
  attempts INTEGER NOT NULL DEFAULT 1,
  first_attempt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_attempt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  blocked_until TIMESTAMP WITH TIME ZONE NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on rate limits table
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

-- Only service role can manage rate limits
CREATE POLICY "Service role can manage auth rate limits" 
ON public.auth_rate_limits 
FOR ALL 
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_identifier ON public.auth_rate_limits(identifier);
CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_attempt_type ON public.auth_rate_limits(attempt_type);

-- Create function to check and update rate limits
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  _identifier TEXT,
  _attempt_type TEXT,
  _max_attempts INTEGER DEFAULT 5,
  _window_minutes INTEGER DEFAULT 15,
  _block_minutes INTEGER DEFAULT 60
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  rate_limit_record RECORD;
  is_blocked BOOLEAN := FALSE;
  remaining_attempts INTEGER;
BEGIN
  -- Check if currently blocked
  SELECT * INTO rate_limit_record 
  FROM public.auth_rate_limits 
  WHERE identifier = _identifier 
    AND attempt_type = _attempt_type
    AND blocked_until IS NOT NULL 
    AND blocked_until > now();
    
  IF FOUND THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'blocked', true,
      'blocked_until', rate_limit_record.blocked_until,
      'message', 'Too many attempts. Please try again later.'
    );
  END IF;
  
  -- Get or create rate limit record
  SELECT * INTO rate_limit_record 
  FROM public.auth_rate_limits 
  WHERE identifier = _identifier 
    AND attempt_type = _attempt_type
    AND first_attempt > now() - INTERVAL '1 minute' * _window_minutes;
    
  IF NOT FOUND THEN
    -- Create new rate limit record
    INSERT INTO public.auth_rate_limits (identifier, attempt_type, attempts)
    VALUES (_identifier, _attempt_type, 1);
    
    RETURN jsonb_build_object(
      'allowed', true,
      'blocked', false,
      'attempts', 1,
      'remaining', _max_attempts - 1
    );
  END IF;
  
  -- Check if max attempts exceeded
  IF rate_limit_record.attempts >= _max_attempts THEN
    -- Block the identifier
    UPDATE public.auth_rate_limits 
    SET blocked_until = now() + INTERVAL '1 minute' * _block_minutes,
        last_attempt = now()
    WHERE id = rate_limit_record.id;
    
    RETURN jsonb_build_object(
      'allowed', false,
      'blocked', true,
      'attempts', rate_limit_record.attempts + 1,
      'message', 'Too many attempts. Account temporarily blocked.'
    );
  END IF;
  
  -- Increment attempts
  UPDATE public.auth_rate_limits 
  SET attempts = attempts + 1,
      last_attempt = now()
  WHERE id = rate_limit_record.id;
  
  remaining_attempts := _max_attempts - (rate_limit_record.attempts + 1);
  
  RETURN jsonb_build_object(
    'allowed', true,
    'blocked', false,
    'attempts', rate_limit_record.attempts + 1,
    'remaining', remaining_attempts,
    'message', CASE 
      WHEN remaining_attempts <= 2 THEN 'Warning: Few attempts remaining'
      ELSE 'Attempt recorded'
    END
  );
END;
$$;

-- Create function to reset rate limits (admin use)
CREATE OR REPLACE FUNCTION public.reset_rate_limit(
  _identifier TEXT,
  _attempt_type TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF _attempt_type IS NULL THEN
    DELETE FROM public.auth_rate_limits WHERE identifier = _identifier;
  ELSE
    DELETE FROM public.auth_rate_limits 
    WHERE identifier = _identifier AND attempt_type = _attempt_type;
  END IF;
  
  RETURN TRUE;
END;
$$;