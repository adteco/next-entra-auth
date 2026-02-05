import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/config";
import { Role } from "@/types/auth";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin?callbackUrl=/profile");
  }

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Profile
        </h1>

        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
              <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {session.user.name?.charAt(0) || session.user.email?.charAt(0) || "U"}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                {session.user.name || "User"}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">{session.user.email}</p>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                session.user.role === Role.ADMIN
                  ? "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
                  : session.user.role === Role.MANAGER
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
                  : session.user.role === Role.USER
                  ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
              }`}>
                {session.user.role.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                User ID
              </label>
              <p className="text-gray-900 dark:text-white font-mono text-sm bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded">
                {session.user.id}
              </p>
            </div>
            
            {session.user.tenantId && (
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Azure AD Tenant ID
                </label>
                <p className="text-gray-900 dark:text-white font-mono text-sm bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded">
                  {session.user.tenantId}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Permissions Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Your Permissions
          </h3>
          <div className="flex flex-wrap gap-2">
            {session.user.permissions.map((permission) => (
              <span
                key={permission}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
              >
                {permission.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>

        {/* Session Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Session Information
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Authentication Method</span>
              <span className="text-gray-900 dark:text-white">Azure Entra ID</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Session Type</span>
              <span className="text-gray-900 dark:text-white">JWT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Access Token</span>
              <span className="text-gray-900 dark:text-white">
                {session.accessToken ? "Present" : "Not available"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
