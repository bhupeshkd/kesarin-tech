"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  SlidersHorizontal,
  Workflow,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { signOut } from "@/lib/admin/actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/settings", label: "Hero & Brand Settings", icon: SlidersHorizontal },
  { href: "/admin/content", label: "Services & Process", icon: Layers },
  { href: "/admin/cases", label: "What We're Building", icon: Briefcase },
  { href: "/admin/stack", label: "Tech Stack", icon: Workflow },
  { href: "/admin/leads", label: "Leads Inbox", icon: Inbox },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = (
    <>
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "border border-line bg-canvas font-semibold text-ink shadow-card"
                : "text-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <item.icon
              className={`h-4.5 w-4.5 ${active ? "text-accent" : "text-brand"}`}
              aria-hidden="true"
            />
            {item.label}
          </Link>
        );
      })}
    </>
  );

  const sidebarFooter = (
    <div className="space-y-3">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <ExternalLink className="h-4.5 w-4.5 text-brand" aria-hidden="true" />
        View Live Site
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-red-600 dark:hover:text-red-400"
        >
          <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
          Sign Out
        </button>
      </form>
      <div className="rounded-xl border border-line bg-surface px-3.5 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Signed in as
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-ink" title={userEmail}>
          {userEmail}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-line bg-surface px-5 py-6 lg:flex">
        <Logo />
        <p className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
          Admin Console
        </p>
        <nav aria-label="Admin" className="mt-8 flex flex-col gap-1.5">
          {navLinks}
        </nav>
        <div className="mt-auto">{sidebarFooter}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[86%] max-w-xs flex-col border-r border-line bg-canvas p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Admin mobile" className="mt-8 flex flex-col gap-1.5">
              {navLinks}
            </nav>
            <div className="mt-auto">{sidebarFooter}</div>
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-ink">
                  Kesarin Admin
                </p>
                <p className="hidden truncate text-xs text-muted sm:block">{userEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <Link
                href="/"
                className="hidden items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50 sm:inline-flex"
              >
                <ExternalLink className="h-4 w-4 text-brand" aria-hidden="true" />
                View Live Site
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143757] dark:bg-accent dark:hover:bg-[#ea6a0c]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}

