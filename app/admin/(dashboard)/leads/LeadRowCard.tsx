"use client";

import { useState } from "react";
import { Check, Copy, Mail, Phone, Trash2 } from "lucide-react";
import type { LeadRow, LeadStatus } from "@/lib/supabase/types";
import { adminInputClasses } from "@/components/admin/ui";

const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "proposal", label: "Proposal" },
  { value: "closed", label: "Closed" },
];

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "border-sky/40 bg-sky/10 text-sky",
  contacted: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  proposal: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  closed: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function leadPlainText(lead: LeadRow): string {
  const lines = [
    `Name: ${lead.full_name}`,
    `Email: ${lead.work_email}`,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.company ? `Company: ${lead.company}` : null,
    lead.service_needed ? `Service: ${lead.service_needed}` : null,
    lead.estimated_budget ? `Budget: ${lead.estimated_budget}` : null,
    lead.project_brief ? `Brief: ${lead.project_brief}` : null,
    `Status: ${lead.status}`,
    `Received: ${formatDate(lead.created_at)}`,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
}

export function LeadRowCard({
  lead,
  updateStatusAction,
  deleteAction,
}: {
  lead: LeadRow;
  updateStatusAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(leadPlainText(lead));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="rounded-2xl border border-line bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-bold tracking-tight text-ink">
              {lead.full_name}
            </h2>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[lead.status] ?? STATUS_STYLES.new}`}
            >
              {lead.status}
            </span>
          </div>
          <a
            href={`mailto:${lead.work_email}`}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-accent"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {lead.work_email}
          </a>
          {lead.phone && (
            <a
              href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
              className="ml-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-accent"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {lead.phone}
            </a>
          )}
          <p className="mt-0.5 text-xs text-muted">Received {formatDate(lead.created_at)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyDetails}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy details
              </>
            )}
          </button>
          <form action={deleteAction}>
            <input type="hidden" name="id" value={lead.id} />
            {confirmDelete ? (
              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Confirm delete
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-muted transition-colors hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </button>
            )}
          </form>
        </div>
      </div>

      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Phone Number</dt>
          <dd className="mt-1 text-ink">{lead.phone ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Company / Website</dt>
          <dd className="mt-1 text-ink">{lead.company ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Service Needed</dt>
          <dd className="mt-1 text-ink">{lead.service_needed ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Estimated Budget</dt>
          <dd className="mt-1 text-ink">{lead.estimated_budget ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Pipeline Status</dt>
          <dd className="mt-1.5">
            <form action={updateStatusAction} className="flex items-center gap-2">
              <input type="hidden" name="id" value={lead.id} />
              <label htmlFor={`lead-status-${lead.id}`} className="sr-only">
                Update status for {lead.full_name}
              </label>
              <select
                id={`lead-status-${lead.id}`}
                name="status"
                defaultValue={lead.status}
                className={`${adminInputClasses} select-chevron w-44`}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                Update
              </button>
            </form>
          </dd>
        </div>
      </dl>

      {lead.project_brief && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Project Brief</p>
          <p className="mt-1.5 whitespace-pre-wrap rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink">
            {lead.project_brief}
          </p>
        </div>
      )}
    </article>
  );
}

