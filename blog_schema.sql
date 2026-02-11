-- Create the blogs table
create table if not exists public.blogs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  published_at timestamp with time zone,
  title text not null,
  slug text not null unique,
  short_description text,
  content text,
  thumbnail_url text,
  is_published boolean default false,
  meta_title text,
  meta_description text,
  meta_keywords text,
  author_username text
);

-- Set up Row Level Security (RLS)
alter table public.blogs enable row level security;

-- Create policy to allow everyone to view published blogs
create policy "Public blogs are viewable by everyone"
  on public.blogs for select
  using ( is_published = true );

-- Create policy to allow admins (or authenticated users) to manage all blogs
-- adjust this policy based on your actual auth requirements
create policy "Admins can manage all blogs"
  on public.blogs for all
  using ( true ); 
  -- In a real app, you might want: auth.role() = 'service_role' or a specific admin check
