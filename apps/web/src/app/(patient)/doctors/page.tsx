"use client";

import { useEffect, useState } from "react";
import { getDoctors } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";
import Link from "next/link";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadDoctors() {
      try {
        setLoading(true);
        setError(null);

        const result = await getDoctors();
        setDoctors(result.data.filter((doctor) => doctor.user.isActive));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load doctors");
      } finally {
        setLoading(false);
      }
    }

    void loadDoctors();
  }, []);

  if (loading) {
    return <main className="page muted">Loading doctors...</main>;
  }

  if (error) {
    return (
      <main className="page">
        <p role="alert" className="alert-error">
          {error}
        </p>
      </main>
    );
  }

  const query = search.trim().toLowerCase();
  const matches = doctors.filter((doctor) =>
    `${doctor.user.firstName} ${doctor.user.lastName} ${doctor.specialty}`
      .toLowerCase()
      .includes(query),
  );

  return (
    <main className="page">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Find doctors</h1>
          <p className="page-subtitle">Choose a specialist to see open times.</p>
        </div>
        <input
          type="search"
          aria-label="Search by name or specialty"
          placeholder="Search name or specialty"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="input w-full sm:w-72"
        />
      </div>

      {matches.length === 0 ? (
        <p className="empty">
          {query ? "No doctor matches your search." : "No doctors are currently available."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((doctor) => (
            <Link
              key={doctor.id}
              href={`/doctors/${doctor.id}`}
              className="card card-link flex items-center gap-4"
            >
              <span className="avatar">
                {doctor.user.firstName.charAt(0)}
                {doctor.user.lastName.charAt(0)}
              </span>
              <span>
                <span className="block font-semibold">
                  Dr. {doctor.user.firstName} {doctor.user.lastName}
                </span>
                <span className="block text-sm text-teal-700">
                  {doctor.specialty}
                </span>
                <span className="muted block">{doctor.timezone}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
