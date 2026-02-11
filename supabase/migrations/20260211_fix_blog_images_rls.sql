-- Fix RLS policy for blog_images bucket
-- The admin panel uses a custom auth (not Supabase Auth), so uploads fail with "violates row-level security policy"
-- Solution: Allow anyone to upload to the blog_images bucket (reads are already public)

-- Drop the old restrictive insert policy
DROP POLICY IF EXISTS "Authenticated Users can Insert" ON storage.objects;

-- Create a new policy that allows anyone to insert into blog_images
CREATE POLICY "Anyone can upload blog images"
  ON storage.objects FOR INSERT
  WITH CHECK ( bucket_id = 'blog_images' );

-- Also fix update/delete policies to not require owner matching (admin uploads as anon)
DROP POLICY IF EXISTS "Users can Update own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can Delete own images" ON storage.objects;

CREATE POLICY "Anyone can update blog images"
  ON storage.objects FOR UPDATE
  USING ( bucket_id = 'blog_images' );

CREATE POLICY "Anyone can delete blog images"
  ON storage.objects FOR DELETE
  USING ( bucket_id = 'blog_images' );
