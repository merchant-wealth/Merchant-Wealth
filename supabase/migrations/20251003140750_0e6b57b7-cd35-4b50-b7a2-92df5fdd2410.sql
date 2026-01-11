-- Enable pgcrypto extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Update admin password using crypt function
-- This generates a proper bcrypt hash for "HasanMerchant"
UPDATE public.admin_users 
SET 
  password_hash = crypt('HasanMerchant', gen_salt('bf', 10)),
  updated_at = now()
WHERE username = 'HasanMerchant';

-- Verify the password works by checking if the hash validates
DO $$
DECLARE
  stored_hash TEXT;
  test_result BOOLEAN;
BEGIN
  SELECT password_hash INTO stored_hash 
  FROM public.admin_users 
  WHERE username = 'HasanMerchant';
  
  -- Test if the password validates correctly
  test_result := (stored_hash = crypt('HasanMerchant', stored_hash));
  
  RAISE NOTICE 'Password hash updated. Validation test: %', test_result;
  
  IF NOT test_result THEN
    RAISE EXCEPTION 'Password validation failed!';
  END IF;
END $$;

-- Show the updated user
SELECT username, role, is_active, 
       substring(password_hash, 1, 20) || '...' as password_hash_preview
FROM public.admin_users 
WHERE username = 'HasanMerchant';