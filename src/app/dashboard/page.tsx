import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/config";
import { getImpersonationContext } from "@/lib/auth/impersonation";
import { Role, Permission } from "@/types/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin?callbackUrl=/dashboard");
  }

  const { isImpersonating, targetUser } = await getImpersonationContext();
  const displayUser = isImpersonating && targetUser ? targetUser : session.user;
  const displayRole = isImpersonating && targetUser ? targetUser.role : session.user.role;

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Dashboard
        </h1>

        {/* Impersonation Banner */}
        {isImpersonating && targetUser && (
          <div className="mb-6 p-4 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="text-yellow-800 dark:text-yellow-200 font-medium">
                Viewing as: {targetUser.name} ({targetUser.email}) - {targetUser.role}
              </span>
            </div>
          </div>
        )}

        {/* User Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Welcome, {displayUser.name || displayUser.email}!
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="text-gray-900 dark:text-white">{displayUser.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                displayRole === Role.ADMIN
                  ? "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
                  : displayRole === Role.MANAGER
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
                  : displayRole === Role.USER
                  ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
              }`}>
                {displayRole.toUpperCase()}
              </span>
            </div>
            {session.user.tenantId && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tenant ID</p>
                <p className="text-gray-900 dark:text-white font-mono text-xs">
                  {session.user.tenantId}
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
            {session.user.permissions.map((permission) => (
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
            {session.user.permissions.includes(Permission.VIEW_ADMIN_PANEL) && (
              <a
                href="/admin"
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <h3 className="font-medium text-gray-900 dark:text-white">Admin Panel</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Manage users, roles, and settings
                </p>
              </a>
            )}
            {session.user.permissions.includes(Permission.VIEW_TEAM) && (
              <a
                href="/manager"
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <h3 className="font-medium text-gray-900 dark:text-white">Team Management</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View and manage your team
                </p>
              </a>
            )}
            <a
              href="/profile"
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <h3 className="font-medium text-gray-900 dark:text-white">Profile</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View your profile settings
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
