"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Mail, RotateCcw, Send } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_OPTIONS } from "@/lib/site";
import { PRESELECT_SERVICE_EVENT } from "@/lib/project-events";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/** (Re-exported for existing imports; canonical home is lib/project-events.) */
export { PRESELECT_SERVICE_EVENT } from "@/lib/project-events";

type FormState = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  brief: string;
};
type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = { name: "", email: "", phone: "", company: "", service: "", budget: "", brief: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Digits only (ignoring +, spaces and dashes): 7–15 digits, per international numbers. */
const PHONE_RE = /^\+?[\d\s-]{7,20}$/;
const phoneDigits = (v: string) => v.replace(/\D/g, "");
const BRIEF_MAX = 2000;
const BRIEF_MIN = 20;

function validate(v: FormState): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!v.email.trim()) e.email = "Email address is required.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  // Phone is optional (email is the reply channel); validate only when provided.
  if (v.phone.trim() && (!PHONE_RE.test(v.phone.trim()) || phoneDigits(v.phone).length < 7 || phoneDigits(v.phone).length > 15))
    e.phone = "Please enter a valid phone number, e.g. +91 98765 43210 — or leave it blank.";
  // Company is optional too.
  if (v.company.trim() && v.company.trim().length < 2) e.company = "Please enter a company name, or leave it blank.";
  if (!v.service) e.service = "Please choose the service you need.";
  if (v.brief.trim().length < BRIEF_MIN) e.brief = "Please describe your project in a sentence or two.";
  else if (v.brief.length > BRIEF_MAX) e.brief = "Please keep the description under 2,000 characters.";
  return e;
}

const inputBase =
  "w-full rounded-xl border bg-canvas px-4 py-3 text-base text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-sky focus:ring-4 focus:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]";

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

  // Service CTAs (e.g. "Discuss This Service") preselect the matching service
  // in every mounted form instance — section form and modal form alike.
  useEffect(() => {
    const onPreselect = (e: Event) => {
      const service = (e as CustomEvent<string>).detail?.trim();
      if (!service || !(SERVICE_OPTIONS as readonly string[]).includes(service)) return;
      setValues((v) => (v.service === service ? v : { ...v, service }));
      setTouched((t) => (t.service ? { ...t, service: false } : t));
    };
    window.addEventListener(PRESELECT_SERVICE_EVENT, onPreselect);
    return () => window.removeEventListener(PRESELECT_SERVICE_EVENT, onPreselect);
  }, []);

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
    setTouched({ name: true, email: true, phone: true, company: true, service: true, brief: true });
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
        const lead = {
          full_name: values.name.trim(),
          work_email: values.email.trim(),
          phone: values.phone.trim(),
          company: values.company.trim() || null,
          service_needed: values.service || null,
          estimated_budget: values.budget || null,
          project_brief: values.brief.trim() || null,
          status: "new",
        };
        let { error } = await supabase.from("leads").insert(lead);
        // Pre-migration safety net (until supabase/add-lead-phone.sql is run):
        // if the `phone` column does not exist yet, retry without it so the
        // inquiry is still saved — never lose a lead over a missing column.
        if (error && (error.code === "42703" || /phone/i.test(error.message))) {
          const { phone: _omit, ...leadWithoutPhone } = lead;
          ({ error } = await supabase.from("leads").insert(leadWithoutPhone));
        }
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

  const submitting = status === "submitting";
  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setErrors({});
    setStatus("idle");
  };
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
      values.phone ? `Phone: ${values.phone}` : null,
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
        <div className="flex min-h-[420px] flex-col items-center justify-center text-center animate-slide-up" role="status" aria-live="polite">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h3 className="mt-6 font-display text-2xl font-bold text-ink">Thank you, {values.name.split(" ")[0]}!</h3>
          <p className="mt-3 max-w-sm text-muted">
            Your inquiry has been received. We&apos;ll reply to{" "}
            <span className="break-all font-semibold text-ink">{values.email}</span> within 1–2 business days with
            honest next steps.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-[#a8380a] dark:hover:bg-[#ea6a0c]"
              >
                Close
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand/50"
            >
              Send another inquiry
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-busy={submitting} className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <p className="-mb-1 text-xs text-muted sm:col-span-2">
            Fields marked <span className="font-semibold text-accent">*</span> are required. Phone, company and budget are optional.
          </p>
          <Field id="name" prefix={idPrefix} label="Full Name" required error={touched.name ? errors.name : undefined}>
            <input id={fid("name")} name="name" autoComplete="name" required aria-required="true" placeholder="Your full name" value={values.name} disabled={submitting} onChange={update("name")} onBlur={blur("name")} className={fieldClass("name")} aria-invalid={!!(touched.name && errors.name)} aria-describedby={`${idPrefix}-err-name`} />
          </Field>
          <Field id="email" prefix={idPrefix} label="Email Address" required error={touched.email ? errors.email : undefined}>
            <input id={fid("email")} name="email" type="email" autoComplete="email" required aria-required="true" placeholder="you@company.com" value={values.email} disabled={submitting} onChange={update("email")} onBlur={blur("email")} className={fieldClass("email")} aria-invalid={!!(touched.email && errors.email)} aria-describedby={`${idPrefix}-err-email`} />
          </Field>
          <Field id="phone" prefix={idPrefix} label="Phone Number (optional)" error={touched.phone ? errors.phone : undefined}>
            <input id={fid("phone")} name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" value={values.phone} disabled={submitting} onChange={update("phone")} onBlur={blur("phone")} className={fieldClass("phone")} aria-invalid={!!(touched.phone && errors.phone)} aria-describedby={`${idPrefix}-err-phone`} />
          </Field>
          <Field id="company" prefix={idPrefix} label="Company Name (optional)" className="sm:col-span-2" error={touched.company ? errors.company : undefined}>
            <input id={fid("company")} name="company" autoComplete="organization" placeholder="Your company or organisation" value={values.company} disabled={submitting} onChange={update("company")} onBlur={blur("company")} className={fieldClass("company")} aria-invalid={!!(touched.company && errors.company)} aria-describedby={`${idPrefix}-err-company`} />
          </Field>
          <Field id="service" prefix={idPrefix} label="Service Required" required error={touched.service ? errors.service : undefined}>
            <select id={fid("service")} name="service" required aria-required="true" value={values.service} disabled={submitting} onChange={update("service")} onBlur={blur("service")} aria-invalid={!!(touched.service && errors.service)} aria-describedby={`${idPrefix}-err-service`} className={`${fieldClass("service")} select-chevron`}>
              <option value="">Select a service</option>
              {SERVICE_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field id="budget" prefix={idPrefix} label="Estimated Budget (optional)">
            <select id={fid("budget")} name="budget" value={values.budget} disabled={submitting} onChange={update("budget")} className={`${fieldClass("budget")} select-chevron`}>
              <option value="">Select a range</option>
              {BUDGET_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field id="brief" prefix={idPrefix} label="Project Description" required className="sm:col-span-2" error={touched.brief ? errors.brief : undefined} hint={`${values.brief.length}/${BRIEF_MAX}`} hintWarn={values.brief.length > BRIEF_MAX * 0.9}>
            <textarea id={fid("brief")} name="brief" rows={5} maxLength={BRIEF_MAX} required aria-required="true" placeholder="Tell us about your idea or problem in your own words: what you'd like to build, who it's for, and any timeline you have in mind. Rough is fine — we'll help you shape it." value={values.brief} disabled={submitting} onChange={update("brief")} onBlur={blur("brief")} className={`${fieldClass("brief")} resize-y`} aria-invalid={!!(touched.brief && errors.brief)} aria-describedby={`${idPrefix}-err-brief`} />
          </Field>

          {status === "error" && (
            <div className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-sm text-red-700 dark:text-red-300 sm:col-span-2" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Your inquiry wasn&apos;t sent.</p>
                <p className="mt-1">
                  Nothing you typed is lost. Press <span className="font-semibold">Try Again</span> below,
                  or send the same details from your email app:
                </p>
                <a
                  href={mailtoHref}
                  className="mt-2 inline-flex items-center gap-1.5 break-all font-semibold underline underline-offset-2 hover:text-red-500"
                >
                  <Mail className="h-4 w-4 shrink-0" /> Email {contactEmail}
                </a>
              </div>
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-[15px] font-semibold text-accent-ink shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#a8380a] disabled:translate-y-0 disabled:opacity-70 dark:hover:bg-[#ea6a0c]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : status === "error" ? (
                <>
                  Try Again <RotateCcw className="h-4 w-4" />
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
  hintWarn,
  className = "",
  children,
}: {
  id: string;
  prefix: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  hintWarn?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={`${prefix}-${id}`} className="text-sm font-semibold text-ink">
          {label} {required && <span className="text-accent">*</span>}
        </label>
        {hint && <span className={`font-mono text-[11px] ${hintWarn ? "font-semibold text-accent" : "text-muted"}`}>{hint}</span>}
      </div>
      {children}
      <p id={`${prefix}-err-${id}`} className={`mt-1.5 items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 ${error ? "flex" : "hidden"}`} role={error ? "alert" : undefined}>
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {error}
      </p>
    </div>
  );
}
