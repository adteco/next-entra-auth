"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "./config";
import { Role, Permission, ROLE_PERMISSIONS, ImpersonationContext } from "@/types/auth";
import { hasPermission } from "./authorization";
import { cookies } from "next/headers";

const IMPERSONATION_COOKIE = "impersonation_context";

// Mock user database - replace with your actual user lookup
const mockUsers: Record<string, { id: string; email: string; name: string; role: Role }> = {
  "user-1": { id: "user-1", email: "admin@example.com", name: "Admin User", role: Role.ADMIN },
  "user-2": { id: "user-2", email: "manager@example.com", name: "Manager User", role: Role.MANAGER },
  "user-3": { id: "user-3", email: "user@example.com", name: "Regular User", role: Role.USER },
  "user-4": { id: "user-4", email: "guest@example.com", name: "Guest User", role: Role.GUEST },
};

export interface ImpersonationResult {
  success: boolean;
  error?: string;
  impersonatedUser?: {
    id: string;
    email: string;
    name: string;
    role: Role;
  };
}

// Start impersonating a user
export async function startImpersonation(
  targetUserId: string
): Promise<ImpersonationResult> {
  const session = await getServerSession(authOptions);

  // Check if user is authenticated
  if (!session?.user) {
    return { success: false, error: "Not authenticated" };
  }

  // Check if user has permission to impersonate
  if (!hasPermission(session.user.permissions, Permission.IMPERSONATE_USERS)) {
    return { success: false, error: "You don't have permission to impersonate users" };
  }

  // Check if already impersonating
  if (session.user.impersonation?.isImpersonating) {
    return { success: false, error: "Already impersonating a user. Stop current impersonation first." };
  }

  // Get target user (replace with actual database lookup)
  const targetUser = mockUsers[targetUserId];
  if (!targetUser) {
    return { success: false, error: "Target user not found" };
  }

  // Prevent impersonating users with higher privileges
  const roleHierarchy: Role[] = [Role.GUEST, Role.USER, Role.MANAGER, Role.ADMIN];
  const currentRoleIndex = roleHierarchy.indexOf(session.user.role);
  const targetRoleIndex = roleHierarchy.indexOf(targetUser.role);
  
  if (targetRoleIndex > currentRoleIndex) {
    return { success: false, error: "Cannot impersonate a user with higher privileges" };
  }

  // Store impersonation context in a secure cookie
  const impersonationContext: ImpersonationContext = {
    isImpersonating: true,
    originalUserId: session.user.id,
    originalUserEmail: session.user.email || undefined,
    originalUserRole: session.user.role,
  };

  const cookieStore = await cookies();
  cookieStore.set(IMPERSONATION_COOKIE, JSON.stringify({
    ...impersonationContext,
    targetUserId: targetUser.id,
    targetUserRole: targetUser.role,
  }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60, // 1 hour max impersonation
  });

  return {
    success: true,
    impersonatedUser: targetUser,
  };
}

// Stop impersonating
export async function stopImpersonation(): Promise<ImpersonationResult> {
  const cookieStore = await cookies();
  cookieStore.delete(IMPERSONATION_COOKIE);

  return { success: true };
}

// Get current impersonation context
export async function getImpersonationContext(): Promise<{
  isImpersonating: boolean;
  context?: ImpersonationContext & { targetUserId: string; targetUserRole: Role };
  targetUser?: { id: string; email: string; name: string; role: Role };
}> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(IMPERSONATION_COOKIE);

  if (!cookie?.value) {
    return { isImpersonating: false };
  }

  try {
    const context = JSON.parse(cookie.value);
    const targetUser = mockUsers[context.targetUserId];

    return {
      isImpersonating: true,
      context,
      targetUser,
    };
  } catch {
    return { isImpersonating: false };
  }
}

// Get list of users available for impersonation
export async function getImpersonatableUsers(): Promise<{
  users: Array<{ id: string; email: string; name: string; role: Role }>;
}> {
  const session = await getServerSession(authOptions);

  if (!session?.user || !hasPermission(session.user.permissions, Permission.IMPERSONATE_USERS)) {
    return { users: [] };
  }

  // Filter users based on role hierarchy
  const roleHierarchy: Role[] = [Role.GUEST, Role.USER, Role.MANAGER, Role.ADMIN];
  const currentRoleIndex = roleHierarchy.indexOf(session.user.role);

  const availableUsers = Object.values(mockUsers).filter((user) => {
    const userRoleIndex = roleHierarchy.indexOf(user.role);
    return userRoleIndex <= currentRoleIndex && user.id !== session.user.id;
  });

  return { users: availableUsers };
}
