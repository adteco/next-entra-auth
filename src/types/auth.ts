// Define available roles
export enum Role {
  ADMIN = "admin",
  MANAGER = "manager",
  USER = "user",
  GUEST = "guest",
}

// Define permissions
export enum Permission {
  // User management
  VIEW_USERS = "view_users",
  EDIT_USERS = "edit_users",
  DELETE_USERS = "delete_users",
  IMPERSONATE_USERS = "impersonate_users",

  // Content management
  VIEW_CONTENT = "view_content",
  CREATE_CONTENT = "create_content",
  EDIT_CONTENT = "edit_content",
  DELETE_CONTENT = "delete_content",

  // Admin
  VIEW_ADMIN_PANEL = "view_admin_panel",
  MANAGE_ROLES = "manage_roles",
  VIEW_ANALYTICS = "view_analytics",

  // Manager
  VIEW_TEAM = "view_team",
  MANAGE_TEAM = "manage_team",
}

// Role to permissions mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.ADMIN]: Object.values(Permission), // Admin has all permissions
  [Role.MANAGER]: [
    Permission.VIEW_USERS,
    Permission.VIEW_CONTENT,
    Permission.CREATE_CONTENT,
    Permission.EDIT_CONTENT,
    Permission.VIEW_TEAM,
    Permission.MANAGE_TEAM,
    Permission.VIEW_ANALYTICS,
  ],
  [Role.USER]: [
    Permission.VIEW_CONTENT,
    Permission.CREATE_CONTENT,
    Permission.EDIT_CONTENT,
  ],
  [Role.GUEST]: [Permission.VIEW_CONTENT],
};
