import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import bcrypt from "https://esm.sh/bcryptjs@2.4.3"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const { username, password, action } = await req.json()

    // Debug endpoint to generate hash
    if (action === 'generate_hash') {
      console.log('Generating hash for password:', password)
      const salt = bcrypt.genSaltSync(10)
      const hash = bcrypt.hashSync(password, salt)
      const testResult = bcrypt.compareSync(password, hash)
      
      console.log('Generated hash:', hash)
      console.log('Test result:', testResult)
      
      return new Response(
        JSON.stringify({ 
          success: true,
          password,
          hash,
          testResult
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (action === 'login') {
      console.log('Admin login attempt for:', username)
      
      // Get admin user from database
      const { data: adminUser, error: userError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username)
        .eq('is_active', true)
        .single()

      if (userError || !adminUser) {
        console.log('Admin user not found:', userError)
        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Verify password using bcryptjs (no Worker dependency)
      console.log('Comparing password...')
      console.log('Password provided:', password)
      console.log('Hash from DB:', adminUser.password_hash)
      console.log('Hash starts with:', adminUser.password_hash.substring(0, 7))
      
      const isValidPassword = bcrypt.compareSync(password, adminUser.password_hash)
      console.log('Password validation result:', isValidPassword)
      
      if (!isValidPassword) {
        console.log('Invalid password for admin:', username)
        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Create session token
      const sessionToken = crypto.randomUUID()
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

      const { error: sessionError } = await supabase
        .from('admin_sessions')
        .insert({
          admin_user_id: adminUser.id,
          session_token: sessionToken,
          expires_at: expiresAt.toISOString()
        })

      if (sessionError) {
        console.log('Session creation error:', sessionError)
        return new Response(
          JSON.stringify({ error: 'Login failed' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      console.log('Admin login successful for:', username)
      return new Response(
        JSON.stringify({ 
          success: true, 
          token: sessionToken,
          user: { 
            id: adminUser.id, 
            username: adminUser.username, 
            role: adminUser.role 
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (action === 'verify') {
      const { token } = await req.json()
      
      const { data: session, error: sessionError } = await supabase
        .from('admin_sessions')
        .select(`
          *,
          admin_users (id, username, role, is_active)
        `)
        .eq('session_token', token)
        .gt('expires_at', new Date().toISOString())
        .single()

      if (sessionError || !session || !session.admin_users.is_active) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired session' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          user: session.admin_users
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (action === 'logout') {
      const { token } = await req.json()
      
      await supabase
        .from('admin_sessions')
        .delete()
        .eq('session_token', token)

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Admin auth error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})