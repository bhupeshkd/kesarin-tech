"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_OPTIONS } from "@/lib/site";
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

type Props = {
  contactEmail: string;
  /** Prefix for element ids, so the section form and the popup form can coexist on one page. */
  idPrefix?: string;
  /** When given (popup use), the success screen also offers a Close button. */
  onClose?: () => void;
};

/** The project inquiry form: validation, Supabase/webhook submit, mailto fallback and success state. */
export function ProjectInquiryForm({ contactEmail, idPrefix = "field", onClose }: Props) {
  const fid = (key: string) => `${idPrefix}-${key}`;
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
      document.getElementById(fid(Object.keys(errs)[0]))?.focus();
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

  // Mailto fallback: if the database insert fails (or Supabase is not
  // configured on the static host), the visitor can still reach us with
  // their inquiry pre-filled in their own email app. Values are kept in
  // the form, so nothing they typed is lost.
  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `New project inquiry${values.service ? ` — ${values.service}` : ""}`,
  )}&body=${encodeURIComponent(
    [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.company ? `Company: ${values.company}` : null,
      values.service ? `Project type: ${values.service}` : null,
      values.budget ? `Estimated budget: ${values.budget}` : null,
      "",
      values.brief || "(No project description provided.)",
    ]
      .filter(Boolean)
      .join("\n"),
  )}`;

  return (
    <>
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
          <Field id="name" prefix={idPrefix} label="Full Name" required error={touched.name ? errors.name : undefined}>
            <input id={fid("name")} name="name" autoComplete="name" placeholder="Your full name" value={values.name} onChange={update("name")} onBlur={blur("name")} className={fieldClass("name")} aria-invalid={!!(touched.name && errors.name)} aria-describedby={`${idPrefix}-err-name`} />
          </Field>
          <Field id="email" prefix={idPrefix} label="Business Email" required error={touched.email ? errors.email : undefined}>
            <input id={fid("email")} name="email" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={update("email")} onBlur={blur("email")} className={fieldClass("email")} aria-invalid={!!(touched.email && errors.email)} aria-describedby={`${idPrefix}-err-email`} />
          </Field>
          <Field id="company" prefix={idPrefix} label="Company Name (optional)" className="sm:col-span-2">
            <input id={fid("company")} name="company" autoComplete="organization" placeholder="Company name (optional)" value={values.company} onChange={update("company")} className={fieldClass("company")} />
          </Field>
          <Field id="service" prefix={idPrefix} label="Service Required">
            <select id={fid("service")} name="service" value={values.service} onChange={update("service")} className={`${fieldClass("service")} select-chevron`}>
              <option value="">Select a service</option>
              {SERVICE_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field id="budget" prefix={idPrefix} label="Estimated Budget">
            <select id={fid("budget")} name="budget" value={values.budget} onChange={update("budget")} className={`${fieldClass("budget")} select-chevron`}>
              <option value="">Select a range</option>
              {BUDGET_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field id="brief" prefix={idPrefix} label="Project Description" className="sm:col-span-2" error={touched.brief ? errors.brief : undefined} hint={`${values.brief.length}/2000`}>
            <textarea id={fid("brief")} name="brief" rows={5} placeholder="Tell us about your idea or problem in your own words: what you'd like to build, who it's for, and any timeline you have in mind. Rough is fine — we'll help you shape it." value={values.brief} onChange={update("brief")} onBlur={blur("brief")} className={`${fieldClass("brief")} resize-y`} aria-describedby={`${idPrefix}-err-brief`} />
          </Field>

          {status === "error" && (
            <div className="sm:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">
              <p>
                We couldn&apos;t send your inquiry just now. Your details are still filled in above — please
                either try again, or send this inquiry via your email app:
              </p>
              <a
                href={mailtoHref}
                className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-2 hover:text-red-500"
              >
                <Mail className="h-4 w-4" /> Email us at {contactEmail}
              </a>
            </div>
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
    </>
  );
}

function Field({
  id,
  prefix,
  label,
  required,
  error,
  hint,
  className = "",
  children,
}: {
  id: string;
  prefix: string;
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
        <label htmlFor={`${prefix}-${id}`} className="text-sm font-semibold text-ink">
          {label} {required && <span className="text-accent">*</span>}
        </label>
        {hint && <span className="font-mono text-[11px] text-muted">{hint}</span>}
      </div>
      {children}
      <p id={`${prefix}-err-${id}`} className={`mt-1.5 text-xs text-red-600 dark:text-red-400 ${error ? "" : "hidden"}`} role={error ? "alert" : undefined}>
        {error}
      </p>
    </div>
  );
}
