"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LogoutButton } from "@/features/auth/components/logout-button";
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
    <main className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Doctor Management
            </h1>
            <p className="mt-2 text-gray-600">
              View and manage doctor accounts.
            </p>
            <Link
              href="/admin/dashboard"
              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
            >
              Back to dashboard
            </Link>
          </div>

          <LogoutButton />
        </header>

        <AddDoctorForm onCreated={loadDoctors} />

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Registered Doctors
            </h2>

            <button
              type="button"
              onClick={() => void loadDoctors()}
              disabled={loading}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {actionError && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {actionError}
            </div>
          )}

          {loading && (
            <p className="py-8 text-center text-gray-600">Loading doctors...</p>
          )}

          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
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
            <p className="py-8 text-center text-gray-500">No doctors found.</p>
          )}

          {!loading && !error && doctors.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Specialty</th>
                    <th className="px-4 py-3">Timezone</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {doctors.map((doctor) => (
                    <tr key={doctor.id}>
                      <td className="px-4 py-4 font-medium text-gray-900">
                        {doctor.user.firstName} {doctor.user.lastName}
                      </td>

                      <td className="px-4 py-4 text-gray-700">
                        {doctor.specialty}
                      </td>

                      <td className="px-4 py-4 text-gray-700">
                        {doctor.timezone}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            doctor.user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {doctor.user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={actionLoadingId === doctor.id}
                          onClick={() => void handleStatusChange(doctor)}
                          className="rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50"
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
