"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./Logo";
import type { Role } from "@/lib/status";

const menus: Record<Role, { href: string; label: string }[]> = {
  DONOR: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/profile", label: "Profile" },
    { href: "/donor-preferences", label: "Preferences" },
    { href: "/notifications", label: "Notifications" },
    { href: "/settings", label: "Settings" },
  ],
  HEALTHCARE_STAFF: [
    { href: "/hospital/dashboard", label: "Dashboard" },
    { href: "/hospital/cases", label: "Cases" },
    { href: "/hospital/matches", label: "Matches" },
  ],
  SYSTEM_ADMIN: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/donors", label: "Donors" },
    { href: "/admin/organisations", label: "Organisations" },
    { href: "/admin/matches", label: "Matches" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/audit-logs", label: "Audit logs" },
    { href: "/admin/settings", label: "Settings" },
  ],
};

export function AppShell({
  role,
  name,
  children,
}: {
  role: Role;
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const items = menus[role];

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="bg-[var(--ol-primary-dark)] text-white">
        <div className="kente-bar" />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo href={items[0].href} light />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-white/80 sm:inline">{name}</span>
            <button onClick={signOut} className="rounded-full bg-white/10 px-3 py-2 hover:bg-white/20">
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-sm ${
                  active
                    ? "bg-[var(--ol-clay)] text-white"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
