"use client";

import { PageHeader } from "@/components/page-header";
import { EmptyState, Skeleton } from "@/components/states";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getPatientProfile,
  type PatientProfile,
} from "@/features/patient/patient.api";
import { Icon, type IconName } from "@/components/icons";
import { StatusBadge } from "@/components/status-badge";
import { getPatientAppointmentHistory } from "@/features/appointments/appointment.api";
import type { PatientAppointment } from "@/features/appointments/appointment.types";

const actions: { href: string; icon: IconName; title: string; text: string }[] =
  [
    { href: "/doctors", icon: "search", title: "Find doctors", text: "Browse by specialty" },
    { href: "/appointments", icon: "calendar", title: "My appointments", text: "History and cancellations" },
    { href: "/notifications", icon: "bell", title: "Notifications", text: "Updates from your doctors" },
  ];

export default function PatientDashboardPage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upcoming, setUpcoming] = useState<PatientAppointment[] | null>(null);

  useEffect(() => {
    async function loadUpcoming() {
      try {
        const result = await getPatientAppointmentHistory({ limit: 100 });
        const now = Date.now();

        setUpcoming(
          result.data.appointments
            .filter(
              (item) =>
                (item.status === "PENDING" || item.status === "CONFIRMED") &&
                new Date(item.startAt).getTime() > now,
            )
            .sort((a, b) => a.startAt.localeCompare(b.startAt))
            .slice(0, 3),
        );
      } catch {
        // The rest of the dashboard still works without this list.
        setUpcoming(null);
      }
    }

    void loadUpcoming();
  }, []);

  useEffect(() => {
    async function loadProfile() {
      try {
        const result = await getPatientProfile();
        setProfile(result.data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load patient profile",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return (
      <main className="page">
        <Skeleton label="Loading your dashboard..." />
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

  return (
    <main className="page">
      <PageHeader
        icon="heart"
        title={`Welcome, ${profile?.user.firstName} ${profile?.user.lastName}`}
        subtitle="Book a visit or check on the ones you already have."
      >
        <Link href="/doctors" className="btn bg-white text-teal-900 shadow-lg">
          <Icon name="plus" />
          Book an appointment
        </Link>
      </PageHeader>

      <nav aria-label="Quick actions" className="stagger grid gap-4 sm:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="card card-link flex items-center gap-4"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white shadow-md">
              <Icon name={action.icon} className="h-6 w-6" />
            </span>
            <span>
              <span className="block font-semibold">{action.title}</span>
              <span className="muted block">{action.text}</span>
            </span>
          </Link>
        ))}
      </nav>

      {upcoming && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Upcoming appointments</h2>
            <Link href="/appointments" className="text-sm font-medium text-teal-700">
              View all
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <EmptyState icon="calendar">
              You have no upcoming appointments.
            </EmptyState>
          ) : (
            <ul className="stagger grid gap-4 md:grid-cols-3">
              {upcoming.map((item) => (
                <li key={item.id} className="card card-link border-t-4 border-t-teal-500">
                  <StatusBadge status={item.status} />
                  <p className="mt-3 font-semibold">
                    Dr. {item.doctor.user.firstName} {item.doctor.user.lastName}
                  </p>
                  <p className="muted">{item.doctor.specialty}</p>
                  <p className="mt-2 text-sm">
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: item.doctor.timezone,
                    }).format(new Date(item.startAt))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
