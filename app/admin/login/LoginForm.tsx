"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { FormNotice, adminInputClasses } from "@/components/admin/ui";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(
          "We couldn't sign you in with that email and password. Check your credentials and try again.",
        );
        setSubmitting(false);
        return;
      }
      // Hard navigation so the Proxy + layout see the fresh session cookies.
      window.location.href = next;
    } catch {
      setError("Something went wrong signing in. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormNotice error={error || undefined} />

      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-ink">
          Admin Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="you@kesarintech.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${adminInputClasses} pl-10`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-ink">
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Your admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${adminInputClasses} pl-10`}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Signing in…
          </>
        ) : (
          "Sign In to Dashboard"
        )}
      </button>

      <p className="text-center text-xs text-muted">
        Demo access is disabled — only the Kesarin admin account can sign in.
      </p>
    </form>
  );
}
