"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
import { useCallback, useEffect, useState } from "react";
import {
  getAdminAppointmentHistory,
  getAdminAppointmentStatistics,
} from "@/features/appointments/appointment.api";
import type {
  AdminAppointment,
  AdminAppointmentStatistics,
  AppointmentPagination,
  AppointmentHistoryFilterStatus,
} from "@/features/appointments/appointment.types";

export default function AdminDashboardPage() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [pagination, setPagination] = useState<AppointmentPagination | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<
    AppointmentHistoryFilterStatus | "ALL"
  >("ALL");
  const [statistics, setStatistics] =
    useState<AdminAppointmentStatistics | null>(null);

  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminAppointmentHistory({
        page,
        limit: 10,
        ...(statusFilter !== "ALL" && { status: statusFilter }),
      });

      if (result.success === false) {
        setError(result.error.message);
        return;
      }

      setAppointments(result.data.appointments);
      setPagination(result.data.pagination);
    } catch {
      setError("Unable to load appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  const loadStatistics = useCallback(async () => {
    setStatisticsLoading(true);
    setStatisticsError("");

    try {
      const result = await getAdminAppointmentStatistics();

      if (result.success === false) {
        setStatisticsError(result.error.message);
        return;
      }

      setStatistics(result.data);
    } catch {
      setStatisticsError("Unable to load appointment statistics.");
    } finally {
      setStatisticsLoading(false);
    }
  }, []);

  useEffect(() => {
    async function run() {
      await loadAppointments();
    }

    void run();
  }, [loadAppointments]);

  useEffect(() => {
    async function run() {
      await loadStatistics();
    }

    void run();
  }, [loadStatistics]);

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  }

  return (
    <main className="page">
      <PageHeader
        icon="chart"
        title="Overview"
        subtitle="Appointments across the platform."
      />

      {statisticsLoading && <Skeleton label="Loading statistics..." />}

      {!statisticsLoading && statisticsError && (
        <div className="alert-error">
          {statisticsError}
          <button
            type="button"
            onClick={() => void loadStatistics()}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {!statisticsLoading && !statisticsError && statistics && (
        <dl className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              ["Total", statistics.total, "chart", "from-teal-500 to-cyan-700"],
              ["Pending", statistics.pending, "clock", "from-amber-400 to-orange-600"],
              ["Confirmed", statistics.confirmed, "check", "from-emerald-400 to-emerald-700"],
              ["Completed", statistics.completed, "shield", "from-sky-400 to-blue-700"],
              ["Cancelled", statistics.cancelled, "x", "from-slate-400 to-slate-600"],
              ["Rejected", statistics.rejected, "trash", "from-rose-400 to-rose-700"],
            ] as const
          ).map(([label, value, icon, color]) => (
            <div key={label} className="card card-link sm:p-4">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${color}`}
              >
                <Icon name={icon} className="h-5 w-5" />
              </span>
              <dt className="muted mt-3">{label}</dt>
              <dd className="text-3xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <section className="card mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">All appointments</h2>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(
                event.target.value as AppointmentHistoryFilterStatus | "ALL",
              );
              setPage(1);
            }}
            className="input"
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {loading && <Skeleton label="Loading appointments..." />}

        {!loading && error && (
          <div className="alert-error">
            {error}
            <button
              type="button"
              onClick={() => void loadAppointments()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && appointments.length === 0 && (
          <EmptyState icon="calendar">No appointments found.</EmptyState>
        )}

        {!loading && !error && appointments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Patient</th>
                  <th className="py-2 pr-4 font-medium">Doctor</th>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr
                    key={appointment.id}
                    className="transition-colors hover:bg-teal-50/70"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium">
                        {appointment.patient.user.firstName}{" "}
                        {appointment.patient.user.lastName}
                      </p>
                      <p className="muted">{appointment.patient.user.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      Dr. {appointment.doctor.user.firstName}{" "}
                      {appointment.doctor.user.lastName}
                    </td>
                    <td className="py-3 pr-4">
                      {formatDate(appointment.startAt)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && pagination && (
          <Pagination pagination={pagination} onChange={setPage} />
        )}
      </section>
    </main>
  );
}
