"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_OPTIONS } from "@/lib/site";
import type { SiteSettings } from "@/lib/site-data";
import { whatsappUrl } from "@/lib/site-helpers";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type FormState = {
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  brief: string;
};
type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = { name: "", email: "", company: "", service: "", budget: "", brief: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: FormState): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!v.email.trim()) e.email = "Email address is required.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.brief.length > 2000) e.brief = "Please keep the brief under 2,000 characters.";
  return e;
}

const inputBase =
  "w-full rounded-xl border bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-sky focus:ring-4 focus:ring-[var(--ring)]";

export function Contact({ settings }: { settings: SiteSettings }) {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const update = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...values, [key]: e.target.value };
    setValues(next);
    if (touched[key]) setErrors(validate(next));
  };
  const blur = (key: keyof FormState) => () => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(values));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, brief: true });
    if (Object.keys(errs).length) {
      document.getElementById(`field-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      // Primary path: insert straight into the Supabase `leads` table (the
      // anon INSERT policy allows it; admins read leads in /admin).
      // Fallback: the /api/inquiry webhook route when Supabase is not wired up.
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { error } = await supabase.from("leads").insert({
          full_name: values.name.trim(),
          work_email: values.email.trim(),
          company: values.company.trim() || null,
          service_needed: values.service || null,
          estimated_budget: values.budget || null,
          project_brief: values.brief.trim() || null,
          status: "new",
        });
        if (error) throw new Error(error.message);
      } else {
        const res = await fetch("/api/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error("Request failed");
      }
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const fieldClass = (key: keyof FormState) =>
    `${inputBase} ${errors[key] && touched[key] ? "border-red-500/70" : "border-line"}`;

  return (
    <section id="contact" className="section-divider py-24 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: direct contact */}
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <span className="h-px w-6 bg-accent" aria-hidden="true" />
            Project Discovery
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Have an Idea? Let&apos;s Build It Together.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Tell us what you&apos;re trying to build or solve. We&apos;ll reply personally, talk through scope and
            next steps, and be honest about timelines and costs.
          </p>

          <ul className="mt-9 space-y-4">
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-brand">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Email</p>
                <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-ink hover:text-accent">
                  {settings.contactEmail}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-brand">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Location</p>
                <p className="font-semibold text-ink">{settings.location}</p>
              </div>
            </li>
          </ul>

          <div className="mt-8 flex gap-3 rounded-2xl border border-accent/25 bg-accent-soft p-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <p className="text-sm leading-relaxed text-ink">
              <span className="font-semibold">We aim to reply within 1–2 business days</span> with honest next
              steps — no obligation, no pressure.
            </p>
          </div>

          <a
            href={whatsappUrl(settings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#06281a] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#20bd5a]"
          >
            <MessageCircle className="h-5 w-5" />
            Quick Chat on WhatsApp
          </a>
        </div>

        {/* Right: form */}
        <div className="theme-fade rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-9">
          {status === "success" ? (
            <div className="flex min-h-[460px] flex-col items-center justify-center text-center animate-slide-up" role="status">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-ink">Thank you, {values.name.split(" ")[0]}!</h3>
              <p className="mt-3 max-w-sm text-muted">
                Your inquiry was received. We&apos;ll reply to{" "}
                <span className="font-semibold text-ink">{values.email}</span> within 1–2 business days with honest
                next steps.
              </p>
              <button
                type="button"
                onClick={() => {
                  setValues(EMPTY);
                  setTouched({});
                  setErrors({});
                  setStatus("idle");
                }}
                className="mt-8 rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand/50"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Full Name" required error={touched.name ? errors.name : undefined}>
                <input id="field-name" name="name" autoComplete="name" placeholder="Your full name" value={values.name} onChange={update("name")} onBlur={blur("name")} className={fieldClass("name")} aria-invalid={!!(touched.name && errors.name)} aria-describedby="err-name" />
              </Field>
              <Field id="email" label="Email Address" required error={touched.email ? errors.email : undefined}>
                <input id="field-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={update("email")} onBlur={blur("email")} className={fieldClass("email")} aria-invalid={!!(touched.email && errors.email)} aria-describedby="err-email" />
              </Field>
              <Field id="company" label="Company Name (optional)" className="sm:col-span-2">
                <input id="field-company" name="company" autoComplete="organization" placeholder="Company name (optional)" value={values.company} onChange={update("company")} className={fieldClass("company")} />
              </Field>
              <Field id="service" label="Project Type">
                <select id="field-service" name="service" value={values.service} onChange={update("service")} className={`${fieldClass("service")} select-chevron`}>
                  <option value="">Select a project type</option>
                  {SERVICE_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field id="budget" label="Estimated Budget">
                <select id="field-budget" name="budget" value={values.budget} onChange={update("budget")} className={`${fieldClass("budget")} select-chevron`}>
                  <option value="">Select a range</option>
                  {BUDGET_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field id="brief" label="Project Description" className="sm:col-span-2" error={touched.brief ? errors.brief : undefined} hint={`${values.brief.length}/2000`}>
                <textarea id="field-brief" name="brief" rows={5} placeholder="Tell us about your idea or problem in your own words: what you'd like to build, who it's for, and any timeline you have in mind. Rough is fine — we'll help you shape it." value={values.brief} onChange={update("brief")} onBlur={blur("brief")} className={`${fieldClass("brief")} resize-y`} aria-describedby="err-brief" />
              </Field>

              {status === "error" && (
                <p className="sm:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">
                  Something went wrong sending your inquiry. Please try again or email us at {settings.contactEmail}.
                </p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-[15px] font-semibold text-white shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c] disabled:translate-y-0 disabled:opacity-70"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send Inquiry <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-muted">
                  No spam, no obligation. We only use your details to reply to your inquiry — see our{" "}
                  <Link href="/privacy" className="font-semibold text-brand hover:text-accent">Privacy Policy</Link>.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  className = "",
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={`field-${id}`} className="text-sm font-semibold text-ink">
          {label} {required && <span className="text-accent">*</span>}
        </label>
        {hint && <span className="font-mono text-[11px] text-muted">{hint}</span>}
      </div>
      {children}
      <p id={`err-${id}`} className={`mt-1.5 text-xs text-red-600 dark:text-red-400 ${error ? "" : "hidden"}`} role={error ? "alert" : undefined}>
        {error}
      </p>
    </div>
  );
}
