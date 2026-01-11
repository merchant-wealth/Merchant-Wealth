-- Update admin credentials
-- New username: HasanMerchant
-- New password: HasanMerchant (bcrypt hash)
UPDATE public.admin_users 
SET 
  username = 'HasanMerchant',
  password_hash = '$2b$10$rZJ5O7YwK4Jf8X1XKqF4.eFvYQBj8KqH1kZzLvGVp5wP8YqH1kZ8W',
  updated_at = now()
WHERE username = 'admin' OR role = 'admin';

-- If no admin exists, create one with new credentials
INSERT INTO public.admin_users (username, password_hash, role, is_active)
SELECT 'HasanMerchant', '$2b$10$rZJ5O7YwK4Jf8X1XKqF4.eFvYQBj8KqH1kZzLvGVp5wP8YqH1kZ8W', 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM public.admin_users WHERE username = 'HasanMerchant');