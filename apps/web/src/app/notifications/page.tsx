"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/auth.context";
import { getDashboardRoute } from "@/features/auth/auth.utils";
import { requestData } from "@/lib/api/request";

type Notifications = {
  unreadCount: number;
  notifications: {
    id: string;
    message: string;
    readAt: string | null;
    createdAt: string;
  }[];
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Notifications | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await requestData<Notifications>("/api/notifications"));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load");
    }
  }, []);

  useEffect(() => {
    async function run() {
      await load();
    }

    void run();
  }, [load]);

  async function markAllRead() {
    try {
      await requestData("/api/notifications", { method: "POST" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update");
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6 sm:p-8">
      {user && (
        <Link
          href={getDashboardRoute(user.role)}
          className="mb-4 inline-block text-sm text-blue-600 hover:underline"
        >
          ← Back to dashboard
        </Link>
      )}

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>

        {data && data.unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Mark all read ({data.unreadCount})
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {!data && !error && <p>Loading...</p>}

      {data?.notifications.length === 0 && <p>No notifications yet.</p>}

      {data?.notifications.map((item) => (
        <article key={item.id} className="border-b py-4">
          <p className={item.readAt ? "" : "font-semibold"}>{item.message}</p>
          <p className="mt-1 text-xs text-gray-500">
            {new Date(item.createdAt).toLocaleString("en-IN")}
          </p>
        </article>
      ))}
    </main>
  );
}
