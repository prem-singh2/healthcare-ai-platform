"use client";

import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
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
    <main className="page">
      <div className="mb-6">
        <h1 className="page-title">Appointments</h1>
        <p className="page-subtitle">
          Confirm new requests and close finished visits. Times are in {timezone}.
        </p>
      </div>

      {actionError && <p className="alert-error mb-4">{actionError}</p>}
      {actionSuccess && <p className="alert-success mb-4">{actionSuccess}</p>}

      {loading && <p className="muted">Loading appointments...</p>}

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
        <p className="empty">No appointments yet.</p>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="space-y-3">
          {appointments.map((appointment) => {
            const busy = actionLoadingId === appointment.id;
            const act = (action: DoctorAppointmentAction) => () =>
              void handleAppointmentAction(appointment.id, action);

            return (
              <article
                key={appointment.id}
                className="card flex flex-wrap items-center gap-4"
              >
                <span className="avatar">
                  {appointment.patient.user.firstName.charAt(0)}
                  {appointment.patient.user.lastName.charAt(0)}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">
                    {appointment.patient.user.firstName}{" "}
                    {appointment.patient.user.lastName}
                  </h2>
                  <p className="muted">
                    {formatAppointmentDate(appointment.startAt)}
                  </p>
                </div>

                <StatusBadge status={appointment.status} />

                {appointment.status === "PENDING" && (
                  <div className="flex gap-2">
                    <button type="button" disabled={busy} onClick={act("confirm")} className="btn-primary">
                      Confirm
                    </button>
                    <button type="button" disabled={busy} onClick={act("reject")} className="btn-danger">
                      Reject
                    </button>
                  </div>
                )}

                {appointment.status === "CONFIRMED" && (
                  <div className="flex gap-2">
                    <button type="button" disabled={busy} onClick={act("complete")} className="btn-primary">
                      Complete
                    </button>
                    <button type="button" disabled={busy} onClick={act("doctor-cancel")} className="btn-danger">
                      Cancel
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {!loading && !error && pagination && (
        <Pagination pagination={pagination} onChange={setPage} />
      )}
    </main>
  );
}
