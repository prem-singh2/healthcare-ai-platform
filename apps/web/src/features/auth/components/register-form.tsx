"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { register } from "@/features/auth/auth.api";

export function RegisterForm() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      await register(form);
      setSuccess(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        aria-label="First name"
        name="firstName"
        placeholder="First name"
        value={form.firstName}
        onChange={handleChange}
        required
        maxLength={100}
        autoComplete="given-name"
        className="input w-full py-3"
      />

      <input
        aria-label="Last name"
        name="lastName"
        placeholder="Last name"
        value={form.lastName}
        onChange={handleChange}
        required
        maxLength={100}
        autoComplete="family-name"
        className="input w-full py-3"
      />

      <input
        aria-label="Email address"
        name="email"
        type="email"
        placeholder="Email address"
        value={form.email}
        onChange={handleChange}
        required
        autoComplete="email"
        className="input w-full py-3"
      />

      <input
        aria-label="Password (8+ characters)"
        name="password"
        type="password"
        placeholder="Password (8+ characters)"
        value={form.password}
        onChange={handleChange}
        required
        minLength={8}
        maxLength={128}
        autoComplete="new-password"
        className="input w-full py-3"
      />

      {error && (
        <p role="alert" className="alert-error">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="alert-success">
          Registration successful. You can now sign in.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3"
      >
        {loading ? "Creating account..." : "Create account"}
        <Icon name="arrow" />
      </button>
    </form>
  );
}
