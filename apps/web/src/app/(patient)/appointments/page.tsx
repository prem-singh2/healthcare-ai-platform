"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
  getPatientAppointmentHistory,
  cancelAppointment,
} from "@/features/appointments/appointment.api";

import type {
  PatientAppointment,
  AppointmentPagination,
  AppointmentHistoryFilterStatus,
} from "@/features/appointments/appointment.types";

function formatAppointmentDate(date: string, timezone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(date));
}

function getStatusClasses(status: PatientAppointment["status"]) {
  switch (status) {
    case "CONFIRMED":
      return "bg-green-100 text-green-700";
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    case "CANCELLED":
      return "bg-gray-100 text-gray-700";
    case "COMPLETED":
      return "bg-blue-100 text-blue-700";
    case "REJECTED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<PatientAppointment[]>([]);
  const [pagination, setPagination] = useState<AppointmentPagination | null>(
    null,
  );

  const [statusFilter, setStatusFilter] = useState<
    AppointmentHistoryFilterStatus | "ALL"
  >("ALL");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancellationError, setCancellationError] = useState<string | null>(
    null,
  );
  const [cancellationSuccess, setCancellationSuccess] = useState<string | null>(
    null,
  );

  async function handleCancelAppointment(appointmentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);
      setCancellationError(null);
      setCancellationSuccess(null);

      await cancelAppointment(appointmentId);

      setCancellationSuccess("Appointment cancelled successfully.");

      await loadAppointments(page);
    } catch (err) {
      setCancellationError(
        err instanceof Error ? err.message : "Unable to cancel appointment",
      );
    } finally {
      setCancellingId(null);
    }
  }

  const loadAppointments = useCallback(
    async (currentPage: number) => {
      try {
        setLoading(true);
        setError(null);

        const result = await getPatientAppointmentHistory({
          page: currentPage,
          limit: 10,
          ...(statusFilter !== "ALL" && { status: statusFilter }),
        });

        setAppointments(result.data.appointments);
        setPagination(result.data.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load appointment history",
        );
      } finally {
        setLoading(false);
      }
    },
    [statusFilter],
  );

  useEffect(() => {
    void loadAppointments(page);
  }, [page, loadAppointments]);

  return (
    <main className="mx-auto max-w-5xl p-6 sm:p-8">
      <div className="mb-8">
        <Link
          href="/dashboard"
          className="mb-4 inline-block text-sm text-blue-600 hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1 className="text-2xl font-bold">My Appointments</h1>
        <p className="mt-2 text-sm text-gray-600">
          View and manage your appointment history.
        </p>
      </div>

      <div className="mb-6">
        <label
          htmlFor="appointment-status"
          className="mb-2 block text-sm font-medium"
        >
          Filter appointments
        </label>

        <select
          id="appointment-status"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(
              event.target.value as AppointmentHistoryFilterStatus | "ALL",
            );
            setPage(1);
          }}
          className="w-full max-w-xs rounded-lg border border-gray-300 px-4 py-2"
        >
          <option value="ALL">All appointments</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {cancellationError && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {cancellationError}
        </p>
      )}

      {cancellationSuccess && (
        <p role="status" className="mb-4 text-sm text-green-700">
          {cancellationSuccess}
        </p>
      )}

      {loading && <p className="text-gray-600">Loading appointments...</p>}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => void loadAppointments(page)}
            className="mt-3 text-sm font-medium text-blue-600 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="rounded-xl border border-gray-200 p-8 text-center">
          <h2 className="font-semibold">No appointments yet</h2>
          <p className="mt-2 text-sm text-gray-600">
            Your appointments will appear here after booking.
          </p>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && (
        <>
          <div className="space-y-4">
            {appointments.map((appointment) => {
              return (
                <article
                  key={appointment.id}
                  className="rounded-xl border border-gray-200 p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h2 className="font-semibold">
                        Dr. {appointment.doctor.user.firstName}{" "}
                        {appointment.doctor.user.lastName}
                      </h2>

                      <p className="mt-1 text-sm text-gray-600">
                        {appointment.doctor.specialty}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(appointment.status)}`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="mt-5 border-t pt-4">
                    <p className="text-sm text-gray-600">
                      Appointment date and time
                    </p>

                    <p className="mt-1 font-medium">
                      {formatAppointmentDate(
                        appointment.startAt,
                        appointment.doctor.timezone,
                      )}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Timezone: {appointment.doctor.timezone}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Appointment ID: {appointment.id}
                    </p>

                    {(appointment.status === "PENDING" ||
                      appointment.status === "CONFIRMED") && (
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(appointment.id)}
                        disabled={cancellingId === appointment.id}
                        className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancellingId === appointment.id
                          ? "Cancelling..."
                          : "Cancel appointment"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {pagination && (
            <div className="mt-8 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage || loading}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
