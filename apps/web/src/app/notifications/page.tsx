"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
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
      <PageHeader
        icon="bell"
        title="Notifications"
        subtitle="Updates about your appointments."
      >
        {data && data.unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="btn-secondary"
          >
            <Icon name="check" />
            Mark all read ({data.unreadCount})
          </button>
        )}
      </PageHeader>

      {error && (
        <p role="alert" className="alert-error mb-4">
          {error}
        </p>
      )}

      {!data && !error && <Skeleton label="Loading..." />}

      {data?.notifications.length === 0 && (
        <EmptyState icon="bell">No notifications yet.</EmptyState>
      )}

      <div className="stagger space-y-3">
        {data?.notifications.map((item) => (
          <article
            key={item.id}
            className={`card card-link flex items-start gap-4 ${item.readAt ? "" : "border-l-4 border-l-teal-500"}`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.readAt ? "bg-slate-100 text-slate-500" : "bg-gradient-to-br from-teal-500 to-indigo-600 text-white shadow-md"}`}
            >
              <Icon name="bell" className="h-5 w-5" />
            </span>
            <div>
              <p className={item.readAt ? "" : "font-medium"}>{item.message}</p>
              <p className="muted mt-1">
                {new Date(item.createdAt).toLocaleString("en-IN")}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
