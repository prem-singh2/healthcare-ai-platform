"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import type { AuthUser } from "@/features/auth/auth.api";
import { getDashboardRoute } from "@/features/auth/auth.utils";
import { LogoutButton } from "@/features/auth/components/logout-button";

const links: Record<AuthUser["role"], { href: string; label: string }[]> = {
  PATIENT: [
    { href: "/dashboard", label: "Home" },
    { href: "/doctors", label: "Find doctors" },
    { href: "/appointments", label: "My appointments" },
  ],
  DOCTOR: [
    { href: "/doctor/dashboard", label: "Appointments" },
    { href: "/doctor/availability", label: "Availability" },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Overview" },
    { href: "/admin/doctors", label: "Doctors" },
  ],
};

export function AppShell({
  role,
  children,
}: {
  role: AuthUser["role"];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const items = [
    ...links[role],
    { href: "/notifications", label: "Notifications" },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
          <Logo href={getDashboardRoute(role)} />

          <nav
            aria-label="Main"
            className="order-last flex w-full flex-wrap gap-1 md:order-none md:w-auto"
          >
            {items.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto">
            <LogoutButton />
          </div>
        </div>
      </header>

      {children}
    </>
  );
}
