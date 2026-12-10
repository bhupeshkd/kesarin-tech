import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { deleteLead, updateLeadStatus } from "@/lib/admin/actions";
import type { AssistantConversationRow, AssistantMessageRow, LeadRow, LeadStatus } from "@/lib/supabase/types";
import { LeadRowCard } from "./LeadRowCard";
import { TranscriptList } from "./TranscriptList";
import { SectionTitle, adminInputClasses } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const STATUSES: LeadStatus[] = ["new", "contacted", "proposal", "closed"];

function parseStatus(raw: string | string[] | undefined): LeadStatus | "all" {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && (STATUSES as string[]).includes(value) ? (value as LeadStatus) : "all";
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[]; q?: string | string[] }>;
}) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const query = (Array.isArray(params.q) ? params.q[0] : params.q) ?? "";

  const supabase = await createClient();
  let leadsQuery = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (status !== "all") {
    leadsQuery = leadsQuery.eq("status", status);
  }
  if (query.trim().length > 0) {
    const term = query.trim().replace(/[%_,()]/g, " ").trim();
    if (term.length > 0) {
      leadsQuery = leadsQuery.or(
        `full_name.ilike.%${term}%,work_email.ilike.%${term}%,phone.ilike.%${term}%,company.ilike.%${term}%`,
      );
    }
  }

  const { data } = await leadsQuery;
  const leads = (data ?? []) as LeadRow[];

  // Assistant chats linked to the visible leads (+ chats whose visitors never
  // shared a phone/email, shown in their own section below). All reads are
  // admin-gated by RLS; if the migration has not run yet these simply return
  // empty and the inbox behaves exactly as before.
  const leadIds = leads.map((l) => l.id);
  const [{ data: convData }, { data: orphanData }] = await Promise.all([
    leadIds.length > 0
      ? supabase.from("assistant_conversations").select("*").in("lead_id", leadIds)
      : Promise.resolve({ data: [] as AssistantConversationRow[] }),
    supabase
      .from("assistant_conversations")
      .select("*")
      .is("lead_id", null)
      .order("updated_at", { ascending: false })
      .limit(25),
  ]);
  const conversations = (convData ?? []) as AssistantConversationRow[];
  const orphanConversations = (orphanData ?? []) as AssistantConversationRow[];
  const conversationByLeadId = new Map<string, AssistantConversationRow>();
  for (const c of conversations) {
    if (c.lead_id && !conversationByLeadId.has(c.lead_id)) conversationByLeadId.set(c.lead_id, c);
  }
  const allConversationIds = [
    ...conversations.map((c) => c.id),
    ...orphanConversations.map((c) => c.id),
  ];
  const { data: msgData } = allConversationIds.length > 0
    ? await supabase
        .from("assistant_messages")
        .select("*")
        .in("conversation_id", allConversationIds)
        .order("created_at", { ascending: true })
    : { data: [] as AssistantMessageRow[] };
  const messagesByConversationId = new Map<string, AssistantMessageRow[]>();
  for (const m of (msgData ?? []) as AssistantMessageRow[]) {
    const list = messagesByConversationId.get(m.conversation_id) ?? [];
    list.push(m);
    messagesByConversationId.set(m.conversation_id, list);
  }

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Leads Inbox"
        description="Project Discovery submissions from the public contact form. Move each inquiry along the pipeline, copy client details, or delete spam."
      />

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="lead-search" className="mb-1.5 block text-sm font-semibold text-ink">
            Search name, email, or company
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="lead-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search inquiries…"
              className={`${adminInputClasses} pl-10`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="lead-status" className="mb-1.5 block text-sm font-semibold text-ink">
            Status
          </label>
          <select
            id="lead-status"
            name="status"
            defaultValue={status}
            className={`${adminInputClasses} select-chevron sm:w-48`}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143757] dark:bg-accent dark:hover:bg-[#ea6a0c]"
        >
          Apply Filters
        </button>
      </form>
      <p className="text-sm text-muted">
        Showing <span className="font-semibold text-ink">{leads.length}</span>{" "}
        {leads.length === 1 ? "inquiry" : "inquiries"}
        {status !== "all" ? ` with status “${status}”` : ""}
        {query.trim() ? ` matching “${query.trim()}”` : ""}.
      </p>

      <div className="space-y-4">
        {leads.map((lead) => {
          const conversation = conversationByLeadId.get(lead.id) ?? null;
          return (
            <LeadRowCard
              key={lead.id}
              lead={lead}
              conversation={conversation}
              messages={conversation ? messagesByConversationId.get(conversation.id) ?? [] : []}
              updateStatusAction={updateLeadStatus}
              deleteAction={deleteLead}
            />
          );
        })}
        {leads.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center text-sm text-muted">
            No inquiries match these filters. Try clearing the search or choosing
            a different status.
          </p>
        )}
      </div>

      {orphanConversations.length > 0 && (
        <section aria-label="Assistant chats without contact details" className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-ink">
              Assistant chats without contact details
            </h2>
            <p className="mt-1 text-sm text-muted">
              Visitors who chatted but never shared a phone number or email, so no
              lead was created for them. The newest {orphanConversations.length}{" "}
              {orphanConversations.length === 1 ? "chat is" : "chats are"} shown.
            </p>
          </div>
          {orphanConversations.map((c) => (
            <article key={c.id} className="rounded-2xl border border-dashed border-line bg-surface p-6 shadow-card">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-base font-bold tracking-tight text-ink">
                  {c.visitor_name || "Anonymous visitor"}
                </h3>
                <span className="inline-flex rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold capitalize text-muted">
                  {c.status}
                </span>
                {c.language_label && (
                  <span className="inline-flex rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
                    {c.language_label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted">
                Started {new Date(c.started_at).toLocaleString()} · last activity{" "}
                {new Date(c.last_message_at).toLocaleString()}
                {c.service_needed ? ` · interested in ${c.service_needed}` : ""}
              </p>
              <div className="mt-3">
                <TranscriptList messages={messagesByConversationId.get(c.id) ?? []} />
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
