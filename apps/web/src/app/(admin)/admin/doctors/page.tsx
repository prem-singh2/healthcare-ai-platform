"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
import { useCallback, useEffect, useState } from "react";
import { AddDoctorForm } from "@/features/doctors/components/add-doctor-form";
import { getDoctors, updateDoctorStatus } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDoctors();

      setDoctors(result.data);
    } catch {
      setError("Unable to load doctors. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function run() {
      await loadDoctors();
    }

    void run();
  }, [loadDoctors]);

  async function handleStatusChange(doctor: Doctor) {
    const nextStatus = !doctor.user.isActive;

    setActionError("");
    setActionLoadingId(doctor.id);

    try {
      const result = await updateDoctorStatus(doctor.id, {
        isActive: nextStatus,
      });

      if (result.success === false) {
        setActionError(result.error.message);
        return;
      }

      setDoctors((current) =>
        current.map((item) =>
          item.id === doctor.id
            ? {
                ...item,
                user: {
                  ...item.user,
                  isActive: result.data.isActive,
                },
              }
            : item,
        ),
      );
    } catch {
      setActionError("Unable to update doctor status.");
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <main className="page">
      <div>
        <PageHeader
          icon="users"
          title="Doctors"
          subtitle="Add doctors and manage their accounts."
        />

        <AddDoctorForm onCreated={loadDoctors} />

        <section className="card">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="section-title">
              Registered Doctors
            </h2>

            <button
              type="button"
              onClick={() => void loadDoctors()}
              disabled={loading}
              className="btn-secondary"
            >
              <Icon name="refresh" />
              Refresh
            </button>
          </div>

          {actionError && (
            <div className="alert-error mb-4">
              {actionError}
            </div>
          )}

          {loading && (
            <Skeleton label="Loading doctors..." />
          )}

          {!loading && error && (
            <div className="alert-error">
              {error}
              <button
                type="button"
                onClick={() => void loadDoctors()}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && doctors.length === 0 && (
            <EmptyState icon="users">No doctors found.</EmptyState>
          )}

          {!loading && !error && doctors.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Doctor</th>
                    <th className="py-3 pr-4 font-medium">Specialty</th>
                    <th className="py-3 pr-4 font-medium">Timezone</th>
                    <th className="py-3 pr-4 font-medium">Account Status</th>
                    <th className="py-3 pr-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {doctors.map((doctor) => (
                    <tr key={doctor.id} className="transition-colors hover:bg-teal-50/70">
                      <td className="py-4 pr-4 font-medium text-slate-900">
                        {doctor.user.firstName} {doctor.user.lastName}
                      </td>

                      <td className="py-4 pr-4 text-slate-700">
                        {doctor.specialty}
                      </td>

                      <td className="py-4 pr-4 text-slate-700">
                        {doctor.timezone}
                      </td>

                      <td className="py-4 pr-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            doctor.user.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {doctor.user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="py-4 pr-4">
                        <button
                          type="button"
                          disabled={actionLoadingId === doctor.id}
                          onClick={() => void handleStatusChange(doctor)}
                          className={doctor.user.isActive ? "btn-danger" : "btn-secondary"}
                        >
                          {actionLoadingId === doctor.id
                            ? "Updating..."
                            : doctor.user.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
