"use client";

import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { EmptyState, Skeleton } from "@/components/states";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { getDoctorById } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";

import {
  getAvailableSlots,
  createAppointment,
} from "@/features/appointments/appointment.api";
import type {
  AppointmentSlot,
  DoctorAvailability,
} from "@/features/appointments/appointment.types";

function getLocalDateString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatSlotTime(isoDate: string, timezone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  }).format(new Date(isoDate));
}

// The browser's date never needs to push updates to React.
const subscribeToNothing = () => () => {};

// The seven calendar days starting at `start` (YYYY-MM-DD).
function nextDays(start: string) {
  if (!start) return [];

  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(`${start}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + offset);

    return {
      value: date.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(date),
    };
  });
}

export default function DoctorProfilePage() {
  const params = useParams<{ doctorId: string }>();
  const doctorId = params.doctorId;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Empty while prerendering; the browser's local date once hydrated.
  const today = useSyncExternalStore(
    subscribeToNothing,
    getLocalDateString,
    () => "",
  );
  const [chosenDate, setSelectedDate] = useState("");
  const selectedDate = chosenDate || today;
  const [availability, setAvailability] = useState<DoctorAvailability | null>(
    null,
  );
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null,
  );
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(
    null,
  );

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  async function handleBooking() {
    if (!selectedSlot) return;

    try {
      setBookingLoading(true);
      setBookingError(null);
      setBookingSuccess(null);

      await createAppointment({
        doctorId,
        startAt: selectedSlot.startAt,
      });

      setBookingSuccess(
        "Appointment requested. You will be notified when the doctor confirms it.",
      );

      setSelectedSlot(null);

      // Refresh availability after successful booking.
      try {
        const refreshed = await getAvailableSlots(doctorId, selectedDate);
        setAvailability(refreshed.data);
      } catch {
        setAvailabilityError(
          "Appointment was booked, but availability could not be refreshed.",
        );
      }
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Unable to book appointment",
      );

      // Re-fetch availability because another patient may have
      // booked the same slot.
      try {
        const refreshed = await getAvailableSlots(doctorId, selectedDate);
        setAvailability(refreshed.data);
        setSelectedSlot(null);
      } catch {
        setAvailabilityError("Unable to refresh available slots.");
      }
    } finally {
      setBookingLoading(false);
    }
  }

  useEffect(() => {
    async function loadDoctor() {
      try {
        setLoading(true);
        setError(null);

        const result = await getDoctorById(doctorId);
        setDoctor(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load doctor profile",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (!doctorId || !selectedDate) return;

    let cancelled = false;

    async function loadAvailability() {
      try {
        setAvailabilityLoading(true);
        setAvailabilityError(null);
        setAvailability(null);
        setSelectedSlot(null);

        const result = await getAvailableSlots(doctorId, selectedDate);

        if (!cancelled) {
          setAvailability(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setAvailabilityError(
            err instanceof Error
              ? err.message
              : "Unable to load available slots",
          );
        }
      } finally {
        if (!cancelled) {
          setAvailabilityLoading(false);
        }
      }
    }

    void loadAvailability();

    return () => {
      cancelled = true;
    };
  }, [doctorId, selectedDate]);

  if (loading) {
    return (
      <main className="page">
        <Skeleton label="Loading doctor profile..." />
      </main>
    );
  }

  if (error || !doctor) {
    return (
      <main className="page">
        <p className="alert-error">{error ?? "Doctor not found"}</p>
        <Link href="/doctors" className="btn-secondary mt-4">
          Back to doctors
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <Link href="/doctors" className="btn-secondary">
        <Icon name="back" />
        Back to doctors
      </Link>

      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <section className="card text-center">
          <Avatar
            firstName={doctor.user.firstName}
            lastName={doctor.user.lastName}
            className="mx-auto h-24 w-24 text-3xl"
          />
          <h1 className="mt-4 text-xl font-semibold">
            Dr. {doctor.user.firstName} {doctor.user.lastName}
          </h1>
          <p className="text-teal-700">{doctor.specialty}</p>
          <p className="muted mt-3 flex items-center justify-center gap-1">
            <Icon name="globe" />
            {doctor.timezone}
          </p>
        </section>

        <section className="card">
          <h2 className="section-title flex items-center gap-2">
            <Icon name="calendar" className="h-5 w-5 text-teal-600" />
            Book an appointment
          </h2>

          <div className="mt-4 flex gap-2 overflow-x-auto py-2">
            {nextDays(today).map((day) => (
              <button
                key={day.value}
                type="button"
                onClick={() => setSelectedDate(day.value)}
                aria-pressed={selectedDate === day.value}
                className="chip rounded-xl whitespace-nowrap"
              >
                {day.label}
              </button>
            ))}
          </div>

          <label htmlFor="appointment-date" className="label mt-4">
            Or pick another date
          </label>
          <input
            id="appointment-date"
            type="date"
            min={today}
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="input"
          />

          {availabilityLoading && (
            <p className="muted mt-4">Loading available slots...</p>
          )}

          {availabilityError && (
            <p className="alert-error mt-4">{availabilityError}</p>
          )}

          {availability && !availabilityLoading && (
            <div className="mt-6">
              <p className="label">Available times ({availability.timezone})</p>

              {availability.slots.length === 0 ? (
                <EmptyState icon="clock">
                  No open times on this date. Try another day.
                </EmptyState>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {availability.slots.map((slot) => (
                    <button
                      key={slot.startAt}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={selectedSlot?.startAt === slot.startAt}
                      className="chip rounded-xl px-2 whitespace-nowrap"
                    >
                      {formatSlotTime(slot.startAt, availability.timezone)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedSlot && availability && (
            <div className="animate-rise mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-teal-50 to-indigo-50 p-4 ring-1 ring-teal-200">
              <p className="text-sm font-medium text-teal-900">
                Selected time:{" "}
                {formatSlotTime(selectedSlot.startAt, availability.timezone)}
              </p>
              <button
                type="button"
                onClick={handleBooking}
                disabled={bookingLoading}
                className="btn-primary"
              >
                <Icon name="check" />
                {bookingLoading ? "Booking..." : "Confirm appointment"}
              </button>
            </div>
          )}

          {bookingError && (
            <p className="alert-error mt-4" role="alert">
              {bookingError}
            </p>
          )}

          {bookingSuccess && (
            <p className="alert-success mt-4" role="status">
              {bookingSuccess}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
