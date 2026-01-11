-- Create a default admin user for testing
-- Password: 'admin123' (bcrypt hash)
INSERT INTO public.admin_users (username, password_hash, role, is_active)
VALUES (
  'admin',
  '$2b$10$8K1p/a0dFVMDF5XzJmKBVeTO5JlZrWOBPfRKgQ5.r7YJY8IxzlwO.',
  'admin',
  true
)
ON CONFLICT (username) DO NOTHING;