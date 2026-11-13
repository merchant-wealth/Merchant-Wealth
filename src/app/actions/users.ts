"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/jwt";

/**
 * Permanently deletes a user and all of their associated data.
 *
 * @param userId The user id to remove.
 * @param adminToken Optional token passed from client if not using cookie.
 */
export async function deleteUser(userId: string, adminToken?: string) {
  try {
    if (!userId) {
      return { success: false, error: "Missing user id." };
    }

    // 1. Verify caller is an admin
    const cookieStore = await cookies();
    const token = adminToken || cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return { success: false, error: "Unauthorized: Missing authentication token." };
    }

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "ADMIN") {
      return { success: false, error: "Unauthorized: Admin privileges required." };
    }

    // 2. Delete user from Prisma (cascades to sessions, goals, recommendations, reviews, etc.)
    await prisma.users.delete({
      where: { id: userId },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Delete User Error:", error);
    return { success: false, error: error.message || "Failed to delete user" };
  }
}
