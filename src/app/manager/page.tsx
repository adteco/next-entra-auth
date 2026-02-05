import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/config";
import { hasPermission } from "@/lib/auth/authorization";
import { Permission } from "@/types/auth";

export default async function ManagerPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin?callbackUrl=/manager");
  }

  // Check for team view permission
  if (!hasPermission(session.user.permissions, Permission.VIEW_TEAM)) {
    redirect("/dashboard?error=access_denied");
  }

  // Mock team data
  const teamMembers = [
    { id: 1, name: "Alice Johnson", email: "alice@example.com", status: "Active", tasksCompleted: 12 },
    { id: 2, name: "Bob Smith", email: "bob@example.com", status: "Active", tasksCompleted: 8 },
    { id: 3, name: "Carol Williams", email: "carol@example.com", status: "Away", tasksCompleted: 15 },
    { id: 4, name: "David Brown", email: "david@example.com", status: "Active", tasksCompleted: 6 },
  ];

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Team Management
          </h1>
          <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg font-medium">
            Manager Access
          </span>
        </div>

        {/* Team Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Team Members</h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{teamMembers.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Now</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {teamMembers.filter(m => m.status === "Active").length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Tasks Completed</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {teamMembers.reduce((sum, m) => sum + m.tasksCompleted, 0)}
            </p>
          </div>
        </div>

        {/* Team Members Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Team Members
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Tasks</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((member) => (
                  <tr key={member.id} className="border-b border-gray-200 dark:border-gray-700">
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{member.name}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{member.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        member.status === "Active"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{member.tasksCompleted}</td>
                    <td className="py-3 px-4 space-x-2">
                      <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm">
                        View
                      </button>
                      {hasPermission(session.user.permissions, Permission.MANAGE_TEAM) && (
                        <button className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 text-sm">
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Analytics Section */}
        {hasPermission(session.user.permissions, Permission.VIEW_ANALYTICS) && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Team Analytics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Productivity Trend</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Team productivity has increased by 15% this month
                </p>
                <div className="mt-4 h-32 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-gray-400">
                  [Chart Placeholder]
                </div>
              </div>
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Task Distribution</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Tasks are evenly distributed across team members
                </p>
                <div className="mt-4 h-32 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-gray-400">
                  [Chart Placeholder]
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
