"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LogoutButton } from "@/features/auth/components/logout-button";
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
    <main className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Manage healthcare platform appointments.
            </p>
            <Link
              href="/admin/doctors"
              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
            >
              Manage doctors
            </Link>
          </div>

          <Link
            href="/notifications"
            className="ml-auto text-sm text-blue-600 hover:underline"
          >
            Notifications
          </Link>

          <LogoutButton />
        </header>

        <section className="mb-8">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Appointment Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Overall appointment statistics across the platform.
            </p>
          </div>

          {statisticsLoading && (
            <p className="py-6 text-center text-gray-600">
              Loading statistics...
            </p>
          )}

          {!statisticsLoading && statisticsError && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Total Appointments", value: statistics.total },
                { label: "Pending", value: statistics.pending },
                { label: "Confirmed", value: statistics.confirmed },
                { label: "Cancelled", value: statistics.cancelled },
                { label: "Completed", value: statistics.completed },
                { label: "Rejected", value: statistics.rejected },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <p className="text-sm font-medium text-gray-500">
                    {item.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                All Appointments
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and monitor platform appointments.
              </p>
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target.value as AppointmentHistoryFilterStatus | "ALL",
                );
                setPage(1);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {loading && (
            <p className="py-8 text-center text-gray-600">
              Loading appointments...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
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
            <p className="py-8 text-center text-gray-500">
              No appointments found.
            </p>
          )}

          {!loading && !error && appointments.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="border-b bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Appointment Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Appointment ID</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {appointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-900">
                          {appointment.patient.user.firstName}{" "}
                          {appointment.patient.user.lastName}
                        </p>
                        <p className="text-gray-500">
                          {appointment.patient.user.email}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-900">
                        {appointment.doctor.user.firstName}{" "}
                        {appointment.doctor.user.lastName}
                      </td>

                      <td className="px-4 py-4 text-gray-700">
                        {formatDate(appointment.startAt)}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                          {appointment.status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-500">
                        {appointment.id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <p className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
                {" · "}
                {pagination.total} appointments
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
