"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth.context";

export function LogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="btn-secondary"
      >
        <Icon name="logout" />
        {loading ? "Signing out..." : "Log out"}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
