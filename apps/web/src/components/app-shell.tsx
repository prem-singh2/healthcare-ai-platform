"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import type { AuthUser } from "@/features/auth/auth.api";
import { getDashboardRoute } from "@/features/auth/auth.utils";
import { LogoutButton } from "@/features/auth/components/logout-button";

type NavItem = { href: string; label: string; icon: IconName };

const links: Record<AuthUser["role"], NavItem[]> = {
  PATIENT: [
    { href: "/dashboard", label: "Home", icon: "home" },
    { href: "/doctors", label: "Find doctors", icon: "search" },
    { href: "/appointments", label: "My appointments", icon: "calendar" },
  ],
  DOCTOR: [
    { href: "/doctor/dashboard", label: "Appointments", icon: "calendar" },
    { href: "/doctor/availability", label: "Availability", icon: "clock" },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Overview", icon: "chart" },
    { href: "/admin/doctors", label: "Doctors", icon: "users" },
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
  const items: NavItem[] = [
    ...links[role],
    { href: "/notifications", label: "Notifications", icon: "bell" },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/60 bg-white/70 shadow-soft backdrop-blur-xl">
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
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-r from-teal-600 to-cyan-700 text-white shadow-md shadow-teal-700/25"
                      : "text-slate-600 hover:-translate-y-0.5 hover:bg-white hover:text-teal-800 hover:shadow-sm"
                  }`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <span className="rounded-full bg-gradient-to-r from-indigo-100 to-teal-100 px-3 py-1 text-xs font-semibold text-indigo-900">
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {children}
    </>
  );
}
