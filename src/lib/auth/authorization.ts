import { getServerSession } from "next-auth";
import { authOptions } from "./config";
import { Role, Permission, ROLE_PERMISSIONS } from "@/types/auth";

// Check if user has a specific permission
export function hasPermission(
  userPermissions: Permission[],
  requiredPermission: Permission
): boolean {
  return userPermissions.includes(requiredPermission);
}

// Check if user has all of the specified permissions
export function hasAllPermissions(
  userPermissions: Permission[],
  requiredPermissions: Permission[]
): boolean {
  return requiredPermissions.every((perm) => userPermissions.includes(perm));
}

// Check if user has any of the specified permissions
export function hasAnyPermission(
  userPermissions: Permission[],
  requiredPermissions: Permission[]
): boolean {
  return requiredPermissions.some((perm) => userPermissions.includes(perm));
}

// Check if user has a specific role or higher
export function hasRole(userRole: Role, requiredRole: Role): boolean {
  const roleHierarchy: Role[] = [Role.GUEST, Role.USER, Role.MANAGER, Role.ADMIN];
  const userRoleIndex = roleHierarchy.indexOf(userRole);
  const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);
  return userRoleIndex >= requiredRoleIndex;
}

// Check if user has exact role
export function isRole(userRole: Role, role: Role): boolean {
  return userRole === role;
}

// Server-side: Get current session with authorization check
export async function getAuthorizedSession(requiredPermission?: Permission) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  if (requiredPermission && !hasPermission(session.user.permissions, requiredPermission)) {
    return null;
  }

  return session;
}

// Server-side: Check if current user can access based on role
export async function canAccessByRole(requiredRole: Role): Promise<boolean> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return false;
  return hasRole(session.user.role, requiredRole);
}

// Server-side: Check if current user can access based on permission
export async function canAccessByPermission(
  requiredPermission: Permission
): Promise<boolean> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return false;
  return hasPermission(session.user.permissions, requiredPermission);
}

// Get permissions for a role
export function getPermissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role];
}

// Check if user is impersonating
export function isImpersonating(session: any): boolean {
  return session?.user?.impersonation?.isImpersonating ?? false;
}
