import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

/** Shared admin form primitives — same tokens/classes as the public site. */

export const adminInputClasses =
  "w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 outline-none transition-colors focus:border-sky focus:ring-4 focus:ring-[var(--ring)]";

export const adminLabelClasses = "mb-1.5 block text-sm font-semibold text-ink";

export function AdminField({
  label,
  htmlFor,
  hint,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={adminLabelClasses}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function FormNotice({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  if (error) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {error}
      </p>
    );
  }
  if (message) {
    return (
      <p
        role="status"
        className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {message}
      </p>
    );
  }
  return null;
}

export function InfoNotice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-sky/30 bg-sky/10 px-4 py-3 text-sm text-ink">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function AdminCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">{title}</h2>
      {description && (
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Small icon button used for row actions (edit/delete/reorder). */
export function IconButton({
  label,
  children,
  className = "",
  type = "submit",
  disabled = false,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  type?: "submit" | "button";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-muted transition-colors hover:border-brand/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

/** Accessible checkbox row matching the design system. */
export function CheckboxRow({
  id,
  name,
  label,
  hint,
  defaultChecked,
}: {
  id: string;
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
      <input
        id={id}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#f97316]"
      />
      <label htmlFor={id} className="text-sm text-ink">
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs font-normal text-muted">{hint}</span>}
      </label>
    </div>
  );
}

export function SubmitButton({ label }: { label: string }) {
  return (
    <button
      type="submit"
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(249,115,22,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c]"
    >
      {label}
    </button>
  );
}

export function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
        {description}
      </p>
    </div>
  );
}
