"use client";

import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { useCallback, useEffect, useState } from "react";
import {
  WEEKDAYS,
  deleteException,
  getAvailability,
  saveException,
  saveWeeklySchedule,
  toMinute,
  toTime,
  type AvailabilityException,
  type Weekday,
} from "@/features/availability/availability.api";

type Row = { key: string; dayOfWeek: Weekday; start: string; end: string };


export default function DoctorAvailabilityPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [exceptions, setExceptions] = useState<AvailabilityException[]>([]);
  const [timezone, setTimezone] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [date, setDate] = useState("");
  const [type, setType] = useState<AvailabilityException["type"]>("CLOSED");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("13:00");

  const load = useCallback(async () => {
    try {
      const data = await getAvailability();

      setTimezone(data.timezone);
      setExceptions(data.exceptions);
      setRows(
        data.schedules.map((schedule) => ({
          key: crypto.randomUUID(),
          dayOfWeek: schedule.dayOfWeek,
          start: toTime(schedule.startMinute),
          end: toTime(schedule.endMinute),
        })),
      );
      setLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load");
    }
  }, []);

  useEffect(() => {
    async function run() {
      await load();
    }

    void run();
  }, [load]);

  async function run(action: () => Promise<unknown>, message: string) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await action();
      await load();
      setSuccess(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save");
    } finally {
      setSaving(false);
    }
  }

  function updateRow(key: string, changes: Partial<Row>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function handleSaveWeek(event: React.FormEvent) {
    event.preventDefault();

    void run(
      () =>
        saveWeeklySchedule(
          rows.map((row) => ({
            dayOfWeek: row.dayOfWeek,
            startMinute: toMinute(row.start),
            endMinute: toMinute(row.end, true),
          })),
        ),
      "Weekly hours saved.",
    );
  }

  function handleSaveException(event: React.FormEvent) {
    event.preventDefault();

    void run(
      () =>
        saveException(
          date,
          type === "CLOSED"
            ? { type }
            : {
                type,
                windows: [
                  {
                    startMinute: toMinute(start),
                    endMinute: toMinute(end, true),
                  },
                ],
              },
        ),
      `Saved the change for ${date}.`,
    );
  }

  return (
    <main className="page-narrow">
      <div>
        <PageHeader
          icon="clock"
          title="Availability"
          subtitle={`Times are in your timezone${timezone ? ` (${timezone})` : ""}.`}
        />

        {error && (
          <p role="alert" className="alert-error mb-4">
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="alert-success mb-4"
          >
            {success}
          </p>
        )}

        <form
          onSubmit={handleSaveWeek}
          className="card mb-6"
        >
          <h2 className="section-title mb-4 flex items-center gap-2">
            <Icon name="clock" className="h-5 w-5 text-teal-600" />
            Weekly hours
          </h2>

          {rows.length === 0 && (
            <p className="mb-4 text-sm text-gray-500">
              No working hours yet. Patients cannot book you until you add some.
            </p>
          )}

          {rows.map((row) => (
            <div key={row.key} className="mb-3 flex flex-wrap items-center gap-3">
              <select
                aria-label="Day"
                value={row.dayOfWeek}
                onChange={(event) =>
                  updateRow(row.key, {
                    dayOfWeek: event.target.value as Weekday,
                  })
                }
                className="input"
              >
                {WEEKDAYS.map((day) => (
                  <option key={day} value={day}>
                    {day.charAt(0) + day.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
              <input
                aria-label="Start time"
                type="time"
                required
                value={row.start}
                onChange={(event) =>
                  updateRow(row.key, { start: event.target.value })
                }
                className="input"
              />
              <span>to</span>
              <input
                aria-label="End time"
                type="time"
                required
                value={row.end}
                onChange={(event) =>
                  updateRow(row.key, { end: event.target.value })
                }
                className="input"
              />
              <button
                type="button"
                onClick={() =>
                  setRows((current) =>
                    current.filter((item) => item.key !== row.key),
                  )
                }
                className="btn-danger px-3"
                aria-label="Remove these hours"
              >
                <Icon name="trash" />
              </button>
            </div>
          ))}

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() =>
                setRows((current) => [
                  ...current,
                  {
                    key: crypto.randomUUID(),
                    dayOfWeek: "MONDAY",
                    start: "09:00",
                    end: "17:00",
                  },
                ])
              }
              className="btn-secondary"
            >
              <Icon name="plus" />
              Add hours
            </button>
            <button
              type="submit"
              disabled={!loaded || saving}
              className="btn-primary"
            >
              <Icon name="check" />
              Save weekly hours
            </button>
          </div>
        </form>

        <section className="card">
          <h2 className="section-title mb-1">Special dates</h2>
          <p className="mb-4 text-sm text-gray-500">
            Take a day off, or use different hours on one date.
          </p>

          <form
            onSubmit={handleSaveException}
            className="mb-6 flex flex-wrap items-center gap-3"
          >
            <input
              aria-label="Date"
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="input"
            />
            <select
              aria-label="Type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as AvailabilityException["type"])
              }
              className="input"
            >
              <option value="CLOSED">Day off</option>
              <option value="CUSTOM_HOURS">Different hours</option>
            </select>

            {type === "CUSTOM_HOURS" && (
              <>
                <input
                  aria-label="Special start time"
                  type="time"
                  required
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  className="input"
                />
                <input
                  aria-label="Special end time"
                  type="time"
                  required
                  value={end}
                  onChange={(event) => setEnd(event.target.value)}
                  className="input"
                />
              </>
            )}

            <button type="submit" disabled={saving} className="btn-secondary">
              Save date
            </button>
          </form>

          {exceptions.map((exception) => (
            <div
              key={exception.date}
              className="flex items-center justify-between border-t border-slate-200 py-3 text-sm"
            >
              <span>
                {exception.date}:{" "}
                {exception.type === "CLOSED"
                  ? "Day off"
                  : exception.windows
                      .map(
                        (window) =>
                          `${toTime(window.startMinute)} to ${toTime(window.endMinute)}`,
                      )
                      .join(", ")}
              </span>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void run(
                    () => deleteException(exception.date),
                    "Special date removed.",
                  )
                }
                className="btn-danger"
              >
                <Icon name="trash" />
                Remove
              </button>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
