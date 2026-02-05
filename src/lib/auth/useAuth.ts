"use client";

import { useMsal, useIsAuthenticated, useAccount } from "@azure/msal-react";
import { InteractionStatus } from "@azure/msal-browser";
import { loginRequest } from "./authConfig";
import { Role, Permission, ROLE_PERMISSIONS } from "@/types/auth";
import { useCallback, useMemo } from "react";

export interface UserInfo {
  id: string;
  name: string | null;
  email: string | null;
  role: Role;
  permissions: Permission[];
  tenantId?: string;
}

export function useAuth() {
  const { instance, accounts, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const account = useAccount(accounts[0] || null);

  const isLoading = inProgress !== InteractionStatus.None;

  // Determine role from account claims (can be customized based on your Azure AD setup)
  const role = useMemo((): Role => {
    if (!account) return Role.GUEST;
    
    // Check for role claims in the token
    // You can configure these in Azure AD App Registration -> Token Configuration
    const idTokenClaims = account.idTokenClaims as Record<string, unknown> | undefined;
    const roles = idTokenClaims?.roles as string[] | undefined;
    
    if (roles?.includes("Admin")) return Role.ADMIN;
    if (roles?.includes("Manager")) return Role.MANAGER;
    if (roles?.includes("User")) return Role.USER;
    
    // Default role for authenticated users
    return Role.USER;
  }, [account]);

  const permissions = useMemo(() => ROLE_PERMISSIONS[role], [role]);

  const user = useMemo((): UserInfo | null => {
    if (!account) return null;
    
    const idTokenClaims = account.idTokenClaims as Record<string, unknown> | undefined;
    
    return {
      id: account.localAccountId,
      name: account.name || null,
      email: account.username || null,
      role,
      permissions,
      tenantId: idTokenClaims?.tid as string | undefined,
    };
  }, [account, role, permissions]);

  const signIn = useCallback(async () => {
    try {
      await instance.loginPopup(loginRequest);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }, [instance]);

  const signInRedirect = useCallback(async () => {
    try {
      await instance.loginRedirect(loginRequest);
    } catch (error) {
      console.error("Login redirect failed:", error);
      throw error;
    }
  }, [instance]);

  const signOut = useCallback(async () => {
    try {
      await instance.logoutPopup({
        postLogoutRedirectUri: "/",
        mainWindowRedirectUri: "/",
      });
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  }, [instance]);

  const signOutRedirect = useCallback(async () => {
    try {
      await instance.logoutRedirect({
        postLogoutRedirectUri: "/",
      });
    } catch (error) {
      console.error("Logout redirect failed:", error);
      throw error;
    }
  }, [instance]);

  const hasPermission = useCallback(
    (permission: Permission) => permissions.includes(permission),
    [permissions]
  );

  const hasRole = useCallback(
    (requiredRole: Role) => {
      const roleHierarchy: Role[] = [Role.GUEST, Role.USER, Role.MANAGER, Role.ADMIN];
      const userRoleIndex = roleHierarchy.indexOf(role);
      const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);
      return userRoleIndex >= requiredRoleIndex;
    },
    [role]
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    signIn,
    signInRedirect,
    signOut,
    signOutRedirect,
    hasPermission,
    hasRole,
    role,
    permissions,
  };
}
