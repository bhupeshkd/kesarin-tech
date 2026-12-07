import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { InfoNotice } from "@/components/admin/ui";

export const metadata: Metadata = {
  title: "Admin Sign In — BhuvTek Technologies",
  description: "Sign in to manage the BhuvTek Technologies website.",
  robots: { index: false, follow: false },
};

/** Safe post-login destination: only same-site /admin paths are honoured. */
function safeNext(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value && value.startsWith("/admin") && !value.startsWith("//")) {
    return value;
  }
  return "/admin";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const configured = isSupabaseConfigured();

  return (
    <main className="relative flex min-h-screen items-center justify-center px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-3xl border border-line bg-surface p-8 shadow-card sm:p-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Admin Console
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink">
            Sign in to BhuvTek Admin
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Manage hero copy, services, case studies, tech stack, and incoming
            project inquiries.
          </p>

          <div className="mt-6">
            {configured ? (
              <LoginForm next={next} />
            ) : (
              <InfoNotice>
                Supabase is not configured yet. Add{" "}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                to <code className="font-mono text-xs">.env.local</code> (see{" "}
                <code className="font-mono text-xs">supabase/schema.sql</code>),
                then restart the dev server.
              </InfoNotice>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Protected area — unauthorized access is prohibited.
        </p>
      </div>
    </main>
  );
}
