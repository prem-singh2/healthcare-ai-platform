"use client";

import { useCallback, useEffect, useState } from "react";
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
    <main className="page-narrow">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="page-title">Notifications</h1>

        {data && data.unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="btn-secondary"
          >
            Mark all read ({data.unreadCount})
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="alert-error mb-4">
          {error}
        </p>
      )}

      {!data && !error && <p className="muted">Loading...</p>}

      {data?.notifications.length === 0 && (
        <p className="empty">No notifications yet.</p>
      )}

      <div className="space-y-2">
        {data?.notifications.map((item) => (
          <article
            key={item.id}
            className={`rounded-xl border p-4 ${item.readAt ? "border-slate-200 bg-white" : "border-teal-200 bg-teal-50"}`}
          >
            <p className={item.readAt ? "" : "font-medium"}>{item.message}</p>
            <p className="muted mt-1">
              {new Date(item.createdAt).toLocaleString("en-IN")}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
