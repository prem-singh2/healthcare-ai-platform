"use client";

import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
import Link from "next/link";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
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
    <main className="page-narrow">
      <PageHeader
        icon="calendar"
        title="My appointments"
        subtitle="View and manage your visits."
      >

        <select
          aria-label="Filter appointments"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(
              event.target.value as AppointmentHistoryFilterStatus | "ALL",
            );
            setPage(1);
          }}
          className="input"
        >
          <option value="ALL">All appointments</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </PageHeader>

      {cancellationError && (
        <p role="alert" className="alert-error mb-4">
          {cancellationError}
        </p>
      )}

      {cancellationSuccess && (
        <p role="status" className="alert-success mb-4">
          {cancellationSuccess}
        </p>
      )}

      {loading && <Skeleton label="Loading appointments..." />}

      {error && (
        <div className="alert-error">
          {error}
          <button
            type="button"
            onClick={() => void loadAppointments(page)}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <EmptyState icon="calendar">
          <p>No appointments here yet.</p>
          <Link href="/doctors" className="btn-primary mt-4">
            <Icon name="search" />
            Find a doctor
          </Link>
        </EmptyState>
      )}

      {!loading && !error && appointments.length > 0 && (
        <>
          <div className="stagger space-y-3">
            {appointments.map((appointment) => (
              <article
                key={appointment.id}
                className="card card-link flex flex-wrap items-center gap-4"
              >
                <Avatar
                  firstName={appointment.doctor.user.firstName}
                  lastName={appointment.doctor.user.lastName}
                />

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">
                    Dr. {appointment.doctor.user.firstName}{" "}
                    {appointment.doctor.user.lastName}
                  </h2>
                  <p className="muted">{appointment.doctor.specialty}</p>
                  <p className="mt-1 text-sm font-medium">
                    {formatAppointmentDate(
                      appointment.startAt,
                      appointment.doctor.timezone,
                    )}
                  </p>
                  <p className="muted">{appointment.doctor.timezone}</p>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <StatusBadge status={appointment.status} />

                  {(appointment.status === "PENDING" ||
                    appointment.status === "CONFIRMED") && (
                    <button
                      type="button"
                      onClick={() => handleCancelAppointment(appointment.id)}
                      disabled={cancellingId === appointment.id}
                      className="btn-danger"
                    >
                      <Icon name="x" />
                      {cancellingId === appointment.id
                        ? "Cancelling..."
                        : "Cancel"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {pagination && (
            <Pagination pagination={pagination} onChange={setPage} />
          )}
        </>
      )}
    </main>
  );
}
