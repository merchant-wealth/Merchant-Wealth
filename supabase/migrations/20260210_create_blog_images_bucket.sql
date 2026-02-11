-- Create the storage bucket for blog images
insert into storage.buckets (id, name, public)
values ('blog_images', 'blog_images', true)
on conflict (id) do nothing;

-- Set up security policies for the bucket
create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'blog_images' );

create policy "Authenticated Users can Insert"
  on storage.objects for insert
  with check ( bucket_id = 'blog_images' and auth.role() = 'authenticated' );

create policy "Users can Update own images"
  on storage.objects for update
  using ( bucket_id = 'blog_images' and auth.uid() = owner );

create policy "Users can Delete own images"
  on storage.objects for delete
  using ( bucket_id = 'blog_images' and auth.uid() = owner );
