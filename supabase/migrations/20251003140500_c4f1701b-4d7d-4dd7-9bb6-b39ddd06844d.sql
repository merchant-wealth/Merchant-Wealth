-- Remove all admin users except HasanMerchant
DELETE FROM public.admin_users 
WHERE username != 'HasanMerchant';

-- Delete all existing sessions
DELETE FROM public.admin_sessions;

-- Update HasanMerchant with correct password hash
-- Password: HasanMerchant (using proper bcrypt hash with cost 10)
UPDATE public.admin_users 
SET 
  password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMye.IizHB3zLZ5WfZKFPWNyWUJzKr0B3Iu',
  role = 'super_admin',
  updated_at = now()
WHERE username = 'HasanMerchant';

-- Verify only HasanMerchant exists
SELECT username, role, is_active, created_at 
FROM public.admin_users;