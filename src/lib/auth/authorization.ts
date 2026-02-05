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

// Get permissions for a role
export function getPermissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role];
}
