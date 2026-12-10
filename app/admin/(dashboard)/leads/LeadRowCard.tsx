"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Mail, MessageSquare, Phone, Trash2 } from "lucide-react";
import type { AssistantConversationRow, AssistantMessageRow, LeadRow, LeadStatus } from "@/lib/supabase/types";
import { TranscriptList, transcriptPlainText } from "./TranscriptList";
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

const SCORE_STYLES: Record<string, string> = {
  Hot: "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
  Warm: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Cold: "border-sky/40 bg-sky/10 text-sky",
};

const ANSWER_LABELS: Record<string, string> = {
  businessType: "Business type",
  needs: "Needs",
  selfUpdate: "Self-update content",
  readiness: "Branding/content ready",
  launch: "Launch timeline",
  budget: "Budget",
  tools: "Current tools",
  manualTask: "Most manual task",
  teamSize: "Who handles it / how often",
};

function effectiveLead(lead: LeadRow, conversation?: AssistantConversationRow | null) {
  const c = conversation ?? undefined;
  return {
    name: c?.visitor_name || lead.full_name,
    email: c?.visitor_email || lead.work_email,
    phone: c?.visitor_phone || lead.phone,
    company: c?.company || lead.company,
    service: c?.service_needed || lead.service_needed,
    budget: c?.estimated_budget || lead.estimated_budget,
    brief: lead.project_brief || c?.brief_text || null,
  };
}

function leadPlainText(
  lead: LeadRow,
  conversation?: AssistantConversationRow | null,
  messages: AssistantMessageRow[] = [],
): string {
  const e = effectiveLead(lead, conversation);
  const lines = [
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    e.phone ? `Phone: ${e.phone}` : null,
    e.company ? `Company: ${e.company}` : null,
    e.service ? `Service: ${e.service}` : null,
    e.budget ? `Budget: ${e.budget}` : null,
    conversation?.timeline ? `Timeline: ${conversation.timeline}` : null,
    conversation?.language_label ? `Conversation language: ${conversation.language_label}` : null,
    conversation?.lead_score ? `Lead score: ${conversation.lead_score}` : null,
    e.brief ? `Brief: ${e.brief}` : null,
    `Status: ${lead.status}`,
    `Received: ${formatDate(lead.created_at)}`,
    messages.length > 0 ? `\n--- Chat transcript ---\n${transcriptPlainText(messages)}` : null,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
}

export function LeadRowCard({
  lead,
  conversation,
  messages = [],
  updateStatusAction,
  deleteAction,
}: {
  lead: LeadRow;
  conversation?: AssistantConversationRow | null;
  messages?: AssistantMessageRow[];
  updateStatusAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const e = effectiveLead(lead, conversation);
  const answers = conversation?.answers ?? {};
  const answerEntries = Object.entries(answers).filter(([, v]) => v && String(v).trim());

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(leadPlainText(lead, conversation, messages));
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
              {e.name}
            </h2>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[lead.status] ?? STATUS_STYLES.new}`}
            >
              {lead.status}
            </span>
            {conversation && (
              <span className="inline-flex rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                Assistant chat
              </span>
            )}
            {conversation?.lead_score && (
              <span
                className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${SCORE_STYLES[conversation.lead_score] ?? SCORE_STYLES.Cold}`}
              >
                {conversation.lead_score} lead
              </span>
            )}
            {conversation?.language_label && (
              <span className="inline-flex rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
                {conversation.language_label}
              </span>
            )}
          </div>
          <a
            href={`mailto:${e.email}`}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-accent"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {e.email}
          </a>
          {e.phone && (
            <a
              href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}
              className="ml-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-accent"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {e.phone}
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
          <dd className="mt-1 text-ink">{e.phone ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Company / Website</dt>
          <dd className="mt-1 text-ink">{e.company ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Service Needed</dt>
          <dd className="mt-1 text-ink">{e.service ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Estimated Budget</dt>
          <dd className="mt-1 text-ink">{e.budget ?? "—"}</dd>
        </div>
        {conversation?.timeline && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Timeline</dt>
            <dd className="mt-1 text-ink">{conversation.timeline}</dd>
          </div>
        )}
        {conversation?.preferred_method && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Preferred Contact Method</dt>
            <dd className="mt-1 text-ink">{conversation.preferred_method}</dd>
          </div>
        )}
        {conversation?.best_time && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Best Time to Reach</dt>
            <dd className="mt-1 text-ink">{conversation.best_time}</dd>
          </div>
        )}
        {conversation?.goal_problem && (
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Goal / Problem (visitor&apos;s words)</dt>
            <dd className="mt-1 text-ink">{conversation.goal_problem}</dd>
          </div>
        )}
        {conversation?.requested_direct_contact && (
          <div className="sm:col-span-2">
            <span className="inline-flex rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              Requested direct contact
            </span>
          </div>
        )}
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

      {e.brief && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Project Brief</p>
          <p className="mt-1.5 whitespace-pre-wrap rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink">
            {e.brief}
          </p>
        </div>
      )}

      {answerEntries.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Discovery Answers</p>
          <dl className="mt-1.5 space-y-2 rounded-xl border border-line bg-canvas px-4 py-3 text-sm">
            {answerEntries.map(([key, value]) => (
              <div key={key} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                <dt className="shrink-0 font-semibold text-muted sm:w-44">{ANSWER_LABELS[key] ?? key}</dt>
                <dd className="text-ink">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {conversation && (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowChat((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400"
            aria-expanded={showChat}
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {showChat ? "Hide chat transcript" : "Show chat transcript"}
            <span className="text-muted">({messages.length} messages)</span>
            {showChat ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          <p className="mt-1.5 text-[11px] text-muted">
            Chat status: {conversation.status} · last activity {formatDate(conversation.last_message_at)}
          </p>
          {showChat && (
            <div className="mt-2">
              <TranscriptList messages={messages} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

