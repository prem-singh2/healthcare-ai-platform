"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { login } from "@/features/auth/auth.api";
import { getDashboardRoute } from "@/features/auth/auth.utils";
import {
  DEMO_ACCOUNTS,
  DEMO_MODE,
  DEMO_PASSWORD,
} from "@/features/auth/demo-accounts";

const looks: Record<string, { icon: IconName; color: string }> = {
  Patient: { icon: "user", color: "from-teal-400 to-cyan-600" },
  Doctor: { icon: "stethoscope", color: "from-indigo-400 to-violet-600" },
  Admin: { icon: "shield", color: "from-rose-400 to-pink-600" },
};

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

      <ul className="stagger mt-4 grid gap-4 sm:grid-cols-3">
        {DEMO_ACCOUNTS.map((account) => (
          <li key={account.email} className="card card-link flex flex-col">
            <span
              className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${looks[account.role]?.color}`}
            >
              <Icon name={looks[account.role]?.icon ?? "user"} className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">{account.role}</h3>
            <p className="muted mt-1">{account.text}</p>
            <p className="mt-3 mb-4 font-mono text-sm break-all">
              {account.email}
            </p>
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => void signIn(account.email)}
              className="btn-primary mt-auto"
            >
              {loading === account.email
                ? "Signing in..."
                : `Sign in as ${account.role.toLowerCase()}`}
              <Icon name="arrow" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
