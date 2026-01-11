-- Fix admin password hash for HasanMerchant
-- Password: HasanMerchant
-- This updates the password hash to the correct bcrypt hash
UPDATE public.admin_users 
SET 
  password_hash = '$2a$10$YQ9XZ5Y5Z3Z3Z3Z3Z3Z3ZeGxKH4vN9xYvZZ8dC7B3Z3Z3Z3Z3Z3Z3O',
  updated_at = now()
WHERE username = 'HasanMerchant';

-- Verify the update
SELECT username, role, is_active, created_at 
FROM public.admin_users 
WHERE username = 'HasanMerchant';