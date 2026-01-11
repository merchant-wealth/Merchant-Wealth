import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
}

const verifyAdminSession = async (supabase: any, token: string) => {
  const { data: session, error } = await supabase
    .from('admin_sessions')
    .select(`
      *,
      admin_users (id, username, role, is_active)
    `)
    .eq('session_token', token)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error || !session || !session.admin_users.is_active) {
    return null
  }
  
  return session.admin_users
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const adminUser = await verifyAdminSession(supabase, token)
    if (!adminUser) {
      return new Response(
        JSON.stringify({ error: 'Invalid session' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const url = new URL(req.url)
    const method = req.method
    const pathParts = url.pathname.split('/').filter(p => p)
    // Extract blog ID if it exists (it will be after 'blog-management' in the path)
    const blogManagementIndex = pathParts.indexOf('blog-management')
    const blogId = blogManagementIndex >= 0 && pathParts.length > blogManagementIndex + 1 
      ? pathParts[blogManagementIndex + 1] 
      : null

    console.log('Request details:', { method, pathname: url.pathname, pathParts, blogId })

    // GET /blog-management - List all blogs for admin
    if (method === 'GET' && !blogId) {
      const { data: blogs, error } = await supabase
        .from('blogs')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        throw error
      }

      return new Response(
        JSON.stringify({ blogs }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // POST /blog-management - Create new blog
    if (method === 'POST') {
      const blogData = await req.json()

      // Generate slug
      const { data: slugData, error: slugError } = await supabase
        .rpc('generate_slug', { title: blogData.title })

      if (slugError) {
        throw slugError
      }

      const newBlog = {
        ...blogData,
        slug: slugData,
        author_id: adminUser.id,
        author_username: adminUser.username,
        published_at: blogData.is_published ? new Date().toISOString() : null
      }

      const { data: blog, error } = await supabase
        .from('blogs')
        .insert(newBlog)
        .select('*')
        .single()

      if (error) {
        throw error
      }

      console.log('Blog created:', blog.title)
      return new Response(
        JSON.stringify({ blog }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // PUT /blog-management/:id - Update blog
    if (method === 'PUT' && blogId) {
      const blogData = await req.json()

      // Generate new slug if title changed
      let slug = blogData.slug
      if (blogData.title) {
        const { data: slugData, error: slugError } = await supabase
          .rpc('generate_slug', { title: blogData.title })

        if (slugError) {
          throw slugError
        }
        slug = slugData
      }

      const updateData = {
        ...blogData,
        slug,
        published_at: blogData.is_published ? 
          (blogData.published_at || new Date().toISOString()) : null
      }

      const { data: blog, error } = await supabase
        .from('blogs')
        .update(updateData)
        .eq('id', blogId)
        .select('*')
        .single()

      if (error) {
        throw error
      }

      console.log('Blog updated:', blog.title)
      return new Response(
        JSON.stringify({ blog }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // DELETE /blog-management/:id - Delete blog
    if (method === 'DELETE' && blogId) {
      console.log('Attempting to delete blog:', blogId)
      
      const { data, error } = await supabase
        .from('blogs')
        .delete()
        .eq('id', blogId)
        .select()

      if (error) {
        console.error('Delete error:', error)
        throw error
      }

      console.log('Blog deleted successfully:', blogId, 'Data:', data)
      return new Response(
        JSON.stringify({ success: true, message: 'Blog deleted successfully' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Blog management error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
