"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startImpersonation, stopImpersonation } from "@/lib/auth/impersonation";
import { Role } from "@/types/auth";

interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

interface Props {
  users: User[];
}

export default function ImpersonationControls({ users }: Props) {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleStartImpersonation = () => {
    if (!selectedUser) return;

    setError(null);
    startTransition(async () => {
      const result = await startImpersonation(selectedUser);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "Failed to start impersonation");
      }
    });
  };

  const handleStopImpersonation = () => {
    setError(null);
    startTransition(async () => {
      await stopImpersonation();
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          disabled={isPending}
        >
          <option value="">Select a user to impersonate...</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name} ({user.email}) - {user.role}
            </option>
          ))}
        </select>

        <button
          onClick={handleStartImpersonation}
          disabled={!selectedUser || isPending}
          className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          {isPending ? "Processing..." : "Start Impersonation"}
        </button>
      </div>

      <button
        onClick={handleStopImpersonation}
        disabled={isPending}
        className="px-6 py-2 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors"
      >
        Stop Impersonation
      </button>
    </div>
  );
}
