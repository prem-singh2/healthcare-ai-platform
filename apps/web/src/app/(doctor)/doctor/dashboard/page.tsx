"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  getDoctorAppointmentHistory,
  updateDoctorAppointmentStatus,
  type DoctorAppointmentAction,
} from "@/features/appointments/appointment.api";
import type {
  DoctorAppointment,
  AppointmentPagination,
} from "@/features/appointments/appointment.types";
import { LogoutButton } from "@/features/auth/components/logout-button";

const actionPastTense: Record<DoctorAppointmentAction, string> = {
  confirm: "confirmed",
  reject: "rejected",
  complete: "completed",
  "doctor-cancel": "cancelled",
};

export default function DoctorDashboardPage() {
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [timezone, setTimezone] = useState("UTC");
  const [pagination, setPagination] = useState<AppointmentPagination | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDoctorAppointmentHistory({
        page,
        limit: 10,
      });

      if (result.success === false) {
        setError(result.error.message);
        return;
      }

      setAppointments(result.data.appointments);
      setPagination(result.data.pagination);
      setTimezone(result.data.timezone);
    } catch {
      setError("Unable to load appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    async function run() {
      await loadAppointments();
    }

    void run();
  }, [loadAppointments]);

  function formatAppointmentDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(date));
  }

  async function handleAppointmentAction(
    appointmentId: string,
    action: DoctorAppointmentAction,
  ) {
    setActionLoadingId(appointmentId);
    setActionError("");
    setActionSuccess("");

    try {
      const result = await updateDoctorAppointmentStatus(appointmentId, action);

      if (result.success === false) {
        setActionError(result.error.message);
        return;
      }

      setActionSuccess(
        `Appointment ${actionPastTense[action]} successfully.`,
      );

      await loadAppointments();
    } catch {
      setActionError("Unable to update appointment. Please try again.");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Doctor Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your appointments and availability.
            </p>
            <Link
              href="/doctor/availability"
              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
            >
              Set my availability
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

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Appointment History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Appointments assigned to you.
            </p>
          </div>

          {actionError && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {actionError}
            </p>
          )}

          {actionSuccess && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {actionSuccess}
            </p>
          )}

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
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <article
                  key={appointment.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {appointment.patient.user.firstName}{" "}
                        {appointment.patient.user.lastName}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600">
                        {formatAppointmentDate(appointment.startAt)}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Appointment ID: {appointment.id}
                      </p>
                    </div>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                      {appointment.status}
                    </span>

                    {appointment.status === "PENDING" && (
                      <div className="mt-4 flex gap-3">
                        <button
                          type="button"
                          disabled={actionLoadingId === appointment.id}
                          onClick={() =>
                            void handleAppointmentAction(
                              appointment.id,
                              "confirm",
                            )
                          }
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                          {actionLoadingId === appointment.id
                            ? "Processing..."
                            : "Confirm"}
                        </button>

                        <button
                          type="button"
                          disabled={actionLoadingId === appointment.id}
                          onClick={() =>
                            void handleAppointmentAction(
                              appointment.id,
                              "reject",
                            )
                          }
                          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
                        >
                          {actionLoadingId === appointment.id
                            ? "Processing..."
                            : "Reject"}
                        </button>
                      </div>
                    )}

                    {appointment.status === "CONFIRMED" && (
                      <div className="mt-4 flex gap-3">
                        <button
                          type="button"
                          disabled={actionLoadingId === appointment.id}
                          onClick={() =>
                            void handleAppointmentAction(
                              appointment.id,
                              "complete",
                            )
                          }
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                          {actionLoadingId === appointment.id
                            ? "Processing..."
                            : "Complete"}
                        </button>

                        <button
                          type="button"
                          disabled={actionLoadingId === appointment.id}
                          onClick={() =>
                            void handleAppointmentAction(
                              appointment.id,
                              "doctor-cancel",
                            )
                          }
                          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
                        >
                          {actionLoadingId === appointment.id
                            ? "Processing..."
                            : "Cancel"}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
              <p className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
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
