import Link from "next/link";
import { ArrowRight, Briefcase, Inbox, Layers, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/lib/supabase/types";
import { SectionTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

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

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [totalLeads, newLeads, activeServices, publishedCases, recentLeads] =
    await Promise.all([
      supabase.from("leads").select("id", { count: "exact", head: true }),
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("services")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("case_studies")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

  const stats = [
    { label: "Total Leads", value: totalLeads.count ?? 0, icon: Inbox, href: "/admin/leads" },
    { label: "New Inquiries", value: newLeads.count ?? 0, icon: Sparkles, href: "/admin/leads?status=new" },
    { label: "Active Services", value: activeServices.count ?? 0, icon: Layers, href: "/admin/content" },
    { label: "Published Case Studies", value: publishedCases.count ?? 0, icon: Briefcase, href: "/admin/cases" },
  ];

  const recent = recentLeads.data ?? [];

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Overview"
        description="Everything on the public site is editable here — changes save to Supabase and appear on the live homepage instantly, no code edits needed."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="theme-fade group rounded-2xl border border-line bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-canvas text-brand transition-colors group-hover:border-accent/40 group-hover:text-accent">
                <s.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowRight
                className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
            </div>
            <p className="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
              {s.value}
            </p>
            <p className="mt-1 text-sm font-medium text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-ink">
              Recent Inquiries
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Latest Project Discovery form submissions, newest first.
            </p>
          </div>
          <Link
            href="/admin/leads"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:text-accent"
          >
            Open inbox <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted">
            No inquiries yet. New submissions from the public contact form will
            appear here instantly.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                  <th scope="col" className="px-6 py-3 font-semibold">Client</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Budget</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-3 font-semibold">Received</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((lead) => (
                  <tr key={lead.id} className="border-b border-line last:border-0 hover:bg-canvas/60">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-ink">{lead.full_name}</p>
                      <p className="text-xs text-muted">{lead.work_email}</p>
                    </td>
                    <td className="px-6 py-3.5 text-muted">{lead.service_needed ?? "—"}</td>
                    <td className="px-6 py-3.5 text-muted">{lead.estimated_budget ?? "—"}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[lead.status as LeadStatus] ?? STATUS_STYLES.new}`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-muted">
                      {formatDate(lead.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

