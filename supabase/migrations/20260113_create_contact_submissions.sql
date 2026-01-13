-- Create contact_submissions table
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  preferred_contact TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can insert (public contact form)
create policy "Anyone can submit contact form"
on public.contact_submissions
for insert
with check (true);

-- Policy: Admins can view all submissions
create policy "Admins can view contact submissions"
on public.contact_submissions
for select
using (
  exists (
    select 1 from public.admin_users
    where admin_users.id = auth.uid()
  )
  OR
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() AND profiles.role = 'admin'
  )
  -- Also allow the session-based admin auth we built
  OR 
  (auth.role() = 'anon' AND EXISTS (
      SELECT 1 FROM public.admin_sessions 
      WHERE session_token = current_setting('request.headers', true)::json->>'authorization'
  ))
);

-- Policy: Admins can update status
create policy "Admins can update contact submissions"
on public.contact_submissions
for update
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);
