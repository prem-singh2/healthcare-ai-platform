"use client";

import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
import { useEffect, useState } from "react";
import { getDoctors } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";
import Link from "next/link";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("");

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
    return (
      <main className="page">
        <Skeleton label="Loading doctors..." />
      </main>
    );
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
  const specialties = [...new Set(doctors.map((item) => item.specialty))].sort();
  const matches = doctors.filter((doctor) =>
    (!specialty || doctor.specialty === specialty) &&
    `${doctor.user.firstName} ${doctor.user.lastName} ${doctor.specialty}`
      .toLowerCase()
      .includes(query),
  );

  return (
    <main className="page">
      <PageHeader
        icon="stethoscope"
        title="Find doctors"
        subtitle="Choose a specialist to see open times."
      >
        <input
          type="search"
          aria-label="Search by name or specialty"
          placeholder="Search name or specialty"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="input w-full sm:w-72"
        />
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2" aria-label="Filter by specialty">
        {["", ...specialties].map((item) => (
          <button
            key={item || "all"}
            type="button"
            aria-pressed={specialty === item}
            onClick={() => setSpecialty(item)}
            className="chip"
          >
            {item || "All specialties"}
          </button>
        ))}
      </div>

      {matches.length === 0 ? (
        <EmptyState icon="search">
          {query || specialty
            ? "No doctor matches your search."
            : "No doctors are currently available."}
        </EmptyState>
      ) : (
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((doctor) => (
            <Link
              key={doctor.id}
              href={`/doctors/${doctor.id}`}
              className="card card-link group flex items-center gap-4"
            >
              <Avatar
                  firstName={doctor.user.firstName}
                  lastName={doctor.user.lastName}
                />
              <span>
                <span className="block font-semibold">
                  Dr. {doctor.user.firstName} {doctor.user.lastName}
                </span>
                <span className="block text-sm text-teal-700">
                  {doctor.specialty}
                </span>
                <span className="muted flex items-center gap-1">
                  <Icon name="globe" className="h-3.5 w-3.5" />
                  {doctor.timezone}
                </span>
              </span>
              <Icon
                name="arrow"
                className="ml-auto h-5 w-5 shrink-0 text-slate-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-teal-600"
              />
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
