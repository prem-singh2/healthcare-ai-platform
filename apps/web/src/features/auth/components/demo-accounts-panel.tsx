"use client";

import { useState } from "react";
import { login } from "@/features/auth/auth.api";
import { getDashboardRoute } from "@/features/auth/auth.utils";
import {
  DEMO_ACCOUNTS,
  DEMO_MODE,
  DEMO_PASSWORD,
} from "@/features/auth/demo-accounts";

export function DemoAccountsPanel() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  if (!DEMO_MODE) return null;

  async function signIn(email: string) {
    setLoading(email);
    setError("");

    try {
      const result = await login({ email, password: DEMO_PASSWORD });
      window.location.assign(getDashboardRoute(result.data.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
      setLoading(null);
    }
  }

  return (
    <section aria-labelledby="demo-title" className="w-full">
      <h2 id="demo-title" className="section-title text-center">
        Try the demo
      </h2>
      <p className="muted mt-1 text-center">
        Password for all three:{" "}
        <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-slate-900">
          {DEMO_PASSWORD}
        </code>
      </p>

      {error && (
        <p role="alert" className="alert-error mt-3">
          {error}
        </p>
      )}

      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {DEMO_ACCOUNTS.map((account) => (
          <li key={account.email} className="card flex flex-col">
            <h3 className="font-semibold">{account.role}</h3>
            <p className="muted mt-1">{account.text}</p>
            <p className="mt-3 mb-4 font-mono text-sm break-all">
              {account.email}
            </p>
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => void signIn(account.email)}
              className="btn-secondary mt-auto"
            >
              {loading === account.email
                ? "Signing in..."
                : `Sign in as ${account.role.toLowerCase()}`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
