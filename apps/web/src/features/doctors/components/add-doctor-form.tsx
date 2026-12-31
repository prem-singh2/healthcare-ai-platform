"use client";

import { useState } from "react";
import { requestData } from "@/lib/api/request";

const fields = [
  { name: "firstName", label: "First name", type: "text", minLength: 2 },
  { name: "lastName", label: "Last name", type: "text", minLength: 2 },
  { name: "email", label: "Email address", type: "email", minLength: 3 },
  {
    name: "password",
    label: "Temporary password (12+ characters)",
    type: "password",
    minLength: 12,
  },
  { name: "specialty", label: "Specialty", type: "text", minLength: 2 },
  { name: "licenseNumber", label: "License number", type: "text", minLength: 3 },
] as const;

export function AddDoctorForm({ onCreated }: { onCreated: () => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await requestData("/api/doctors", {
        method: "POST",
        body: Object.fromEntries(new FormData(form)),
      });

      form.reset();
      setSuccess("Doctor account created.");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add doctor");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <summary className="cursor-pointer text-xl font-semibold text-gray-900">
        Add a doctor
      </summary>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <input
            key={field.name}
            name={field.name}
            type={field.type}
            minLength={field.minLength}
            required
            autoComplete="off"
            aria-label={field.label}
            placeholder={field.label}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
        ))}

        {error && (
          <p role="alert" className="text-sm text-red-700 sm:col-span-2">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-sm text-green-700 sm:col-span-2">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50 sm:col-span-2"
        >
          {saving ? "Creating..." : "Create doctor account"}
        </button>
      </form>
    </details>
  );
}
