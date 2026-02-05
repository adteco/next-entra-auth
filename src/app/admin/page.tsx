import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/config";
import { hasPermission } from "@/lib/auth/authorization";
import { getImpersonatableUsers } from "@/lib/auth/impersonation";
import { Permission, Role } from "@/types/auth";
import ImpersonationControls from "@/components/admin/ImpersonationControls";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin?callbackUrl=/admin");
  }

  // Check for admin panel permission
  if (!hasPermission(session.user.permissions, Permission.VIEW_ADMIN_PANEL)) {
    redirect("/dashboard?error=access_denied");
  }

  const { users } = await getImpersonatableUsers();

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Panel
          </h1>
          <span className="px-4 py-2 bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 rounded-lg font-medium">
            Admin Access
          </span>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">4</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Admins</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">1</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Managers</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">1</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Sessions</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">1</p>
          </div>
        </div>

        {/* Impersonation Section */}
        {hasPermission(session.user.permissions, Permission.IMPERSONATE_USERS) && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              User Impersonation
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Impersonate a user to view the application from their perspective. You can only impersonate users with equal or lower privileges.
            </p>
            <ImpersonationControls users={users} />
          </div>
        )}

        {/* User Management */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            User Management
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">User</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Role</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Admin User", email: "admin@example.com", role: Role.ADMIN },
                  { name: "Manager User", email: "manager@example.com", role: Role.MANAGER },
                  { name: "Regular User", email: "user@example.com", role: Role.USER },
                  { name: "Guest User", email: "guest@example.com", role: Role.GUEST },
                ].map((user, idx) => (
                  <tr key={idx} className="border-b border-gray-200 dark:border-gray-700">
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{user.name}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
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
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Role Permissions Overview */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Role Permissions
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Overview of permissions assigned to each role in the system.
          </p>
          <div className="space-y-4">
            {Object.values(Role).map((role) => (
              <div key={role} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white capitalize mb-2">
                  {role}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {role === Role.ADMIN && "Full system access with all permissions"}
                  {role === Role.MANAGER && "Team management, analytics, and content management"}
                  {role === Role.USER && "Standard content access and creation"}
                  {role === Role.GUEST && "Read-only content access"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
