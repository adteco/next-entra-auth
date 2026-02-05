"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/lib/auth/useAuth";
import { Role, Permission } from "@/types/auth";
import Link from "next/link";

function DashboardContent() {
  const { user, hasPermission } = useAuth();

  if (!user) return null;

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Dashboard
        </h1>

        {/* User Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Welcome, {user.name || user.email}!
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="text-gray-900 dark:text-white">{user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                user.role === Role.ADMIN
                  ? "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
                  : user.role === Role.MANAGER
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
                  : user.role === Role.USER
                  ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
              }`}>
                {user.role.toUpperCase()}
              </span>
            </div>
            {user.tenantId && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tenant ID</p>
                <p className="text-gray-900 dark:text-white font-mono text-xs">
                  {user.tenantId}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Permissions Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Your Permissions
          </h2>
          <div className="flex flex-wrap gap-2">
            {user.permissions.map((permission) => (
              <span
                key={permission}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
              >
                {permission}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Links Based on Role */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hasPermission(Permission.VIEW_ADMIN_PANEL) && (
              <Link
                href="/admin"
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <h3 className="font-medium text-gray-900 dark:text-white">Admin Panel</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Manage users, roles, and settings
                </p>
              </Link>
            )}
            {hasPermission(Permission.VIEW_TEAM) && (
              <Link
                href="/manager"
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <h3 className="font-medium text-gray-900 dark:text-white">Team Management</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View and manage your team
                </p>
              </Link>
            )}
            <Link
              href="/profile"
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <h3 className="font-medium text-gray-900 dark:text-white">Profile</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View your profile settings
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
