"use server";

import { createClient } from "@supabase/supabase-js";

// Privileged Supabase client (service role) — bypasses RLS and can access the
// Auth Admin API. Required to permanently delete a user account.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const adminSupabase = serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

// Public tables that reference a user via `user_id`. These are cleared before
// the auth account is removed so deletion succeeds even when foreign keys are
// not configured with ON DELETE CASCADE.
const USER_OWNED_TABLES = [
  "risk_assessments",
  "client_goals",
  "client_recommendations",
  "yearly_reviews",
  "user_roles",
] as const;

/**
 * Verifies that the supplied admin session token belongs to an active admin.
 * Uses the same RPC the admin auth context relies on, executed server-side
 * with the service role so it cannot be bypassed from the client.
 */
async function assertAdmin(adminToken?: string) {
  if (!adminToken) {
    return { ok: false, error: "Unauthorized: missing admin session." };
  }

  const { data, error } = await adminSupabase!.rpc("admin_verify_session", {
    p_token: adminToken,
  });

  const session = data as any;
  if (error || !session?.success) {
    return {
      ok: false,
      error: "Unauthorized: invalid or expired admin session.",
    };
  }

  const role = session?.user?.role;
  if (role && role !== "admin") {
    return { ok: false, error: "Unauthorized: admin privileges required." };
  }

  return { ok: true as const };
}

/**
 * Permanently deletes a user and all of their associated data.
 *
 * @param userId     The auth user id (profiles.id / profiles.user_id) to remove.
 * @param adminToken The current admin session token (from localStorage), used
 *                   to verify the caller is an authenticated admin.
 */
export async function deleteUser(userId: string, adminToken?: string) {
  try {
    if (!userId) {
      return { success: false, error: "Missing user id." };
    }

    if (!adminSupabase) {
      return {
        success: false,
        error:
          "Server is missing SUPABASE_SERVICE_ROLE_KEY. Cannot delete users.",
      };
    }

    // 0. Authorization — only authenticated admins may delete users.
    const auth = await assertAdmin(adminToken);
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    // 1. Remove dependent rows in public tables first.
    for (const table of USER_OWNED_TABLES) {
      const { error } = await adminSupabase
        .from(table)
        .delete()
        .eq("user_id", userId);

      // Ignore "table/column does not exist" so a missing optional table does
      // not block the deletion of the actual account.
      if (error && !/does not exist/i.test(error.message)) {
        throw new Error(`Failed clearing ${table}: ${error.message}`);
      }
    }

    // 2. Remove the profile row. The auth id may live in either `id` (legacy
    //    schema) or `user_id`, so match on both to be safe.
    const { error: profileError } = await adminSupabase
      .from("profiles")
      .delete()
      .or(`id.eq.${userId},user_id.eq.${userId}`);

    if (profileError && !/does not exist/i.test(profileError.message)) {
      throw new Error(`Failed clearing profiles: ${profileError.message}`);
    }

    // 3. Permanently delete the auth account.
    const { error: authError } = await adminSupabase.auth.admin.deleteUser(
      userId
    );

    if (authError) {
      throw new Error(`Failed deleting auth user: ${authError.message}`);
    }

    return { success: true };
  } catch (error: any) {
    console.error("Delete User Error:", error);
    return { success: false, error: error.message };
  }
}
