import { AlertTriangle, ArrowUpRight, Boxes, FlaskConical, MessageSquare } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { AssistantMockup, CrmDashboardMockup, OpsConsoleMockup } from "@/components/visuals/Mockups";
import type { CaseStudyItem } from "@/lib/site-data";

/** One illustrative mockup per card, in display order (entries are editable in /admin). */
const BUILDING_VISUALS = [CrmDashboardMockup, AssistantMockup, OpsConsoleMockup];

/**
 * Project category shown on each card. Projects are real entries (editable in
 * /admin); the category is derived from the build's own tags/status so the
 * card always labels the work honestly. Unknown builds show "Engineering
 * Demonstration".
 */
const CATEGORY_LABELS: Array<{ test: RegExp; label: string }> = [
  { test: /admin|dashboard|management/i, label: "Web Application · Admin Dashboard" },
  { test: /llm|ai |conversational|assistant|bot/i, label: "AI Assistant" },
  { test: /webhook|automation/i, label: "Workflow Automation" },
];

function categoryFor(title: string, tags: string[], status: string): string {
  const haystack = `${title} ${tags.join(" ")}`;
  for (const { test, label } of CATEGORY_LABELS) {
    if (test.test(haystack)) return label;
  }
  if (/internal project/i.test(status)) return "Custom Web Application";
  return "Engineering Demonstration";
}

/**
 * Project link — labels follow the URL host so we never mislabel. Projects
 * without a genuine external URL never get a fabricated demo link: the AI
 * assistant prototype opens the working assistant on this page, and anything
 * else offers to discuss a similar build.
 */
function projectLink(url: string | null): { href: string; label: string } | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  const host = parsed.hostname.toLowerCase();
  const label = host === "github.com" || host.endsWith(".github.com") || host.endsWith(".github.io") ? "View on GitHub" : "Live demo";
  return { href: parsed.href, label };
}

/** Only recognised status labels render on the pill; anything else (e.g. a
 *  legacy numeric metric left in an old DB row) falls back to "Concept". */
const STATUS_LABELS: Record<string, string> = {
  "internal project": "Internal Project",
  prototype: "Prototype",
  experiment: "Experiment",
  concept: "Concept",
  "in development": "In Development",
};

function statusLabel(raw: string): string {
  return STATUS_LABELS[raw.trim().toLowerCase()] ?? "Concept";
}

/**
 * "What We're Building" — Kesarin Tech's own internal projects, prototypes and
 * experiments. These are explicitly NOT client case studies.
 */
export function Building({ cases }: { cases: CaseStudyItem[] }) {
  return (
    <section id="work" className="border-y border-line bg-canvas py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            align="left"
            eyebrow="What We're Building"
            title="Exploring Ideas. Building What's Next."
            subtitle="Kesarin Tech is an early-stage company, so instead of client case studies we show our own internal projects, prototypes and experiments — engineering demonstrations of how we work."
          />
          <a href="#contact" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:text-accent">
            Discuss an idea with us <ArrowUpRight className="h-4 w-4" />
          </a>
        </Reveal>
        {cases.length === 0 ? (
          <Reveal delay={100}>
            <div className="theme-fade mt-14 flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <FlaskConical className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-ink">New builds are in progress</h3>
              <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
                We&apos;re currently building our first internal prototypes. Check back soon — or tell us what
                you&apos;d like us to explore.
              </p>
              <a href="#contact" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-accent">
                Discuss your project <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>
        ) : (
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {cases.map((c, i) => {
              const Visual = BUILDING_VISUALS[i % BUILDING_VISUALS.length];
              const status = statusLabel(c.metric);
              const link = projectLink(c.projectUrl);
              const category = categoryFor(c.title, c.tags, status);
              const isAssistant = /assistant|conversational|chatbot/i.test(`${c.title} ${c.tags.join(" ")}`);
              return (
                <Reveal key={c.id} delay={i * 110}>
                  <article id={`project-${c.id}`} className="theme-fade group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl">
                    <div className="relative h-64 overflow-hidden border-b border-line bg-gradient-to-br from-surface via-surface to-brand-soft px-6 pb-4 pt-[68px] dark:from-[#0b1630] dark:via-[#0b1426] dark:to-[#0e1d3a]">
                      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
                      <div className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
                      <div className="absolute left-5 top-4 flex items-center gap-2">
                        <span className="rounded-md border border-line bg-canvas/80 px-2 py-1 font-mono text-[10px] font-bold text-muted backdrop-blur">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-md border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent backdrop-blur">
                          {status}
                        </span>
                      </div>
                      <div className="relative h-full transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02]">
                        <Visual />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-7">
                      <h3 className="font-display text-xl font-bold leading-snug text-ink">{c.title}</h3>
                      <p className="mt-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">{category}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {c.tags.map((t) => (
                          <span key={t} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-brand">
                            {t}
                          </span>
                        ))}
                      </div>
                      <dl className="mb-6 mt-6 space-y-5 text-sm">
                        <div className="flex gap-3">
                          <dt className="sr-only">The problem we are exploring</dt>
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                          <dd>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-muted">The problem</span>
                            <span className="mt-1 block leading-relaxed text-ink">{c.problem}</span>
                          </dd>
                        </div>
                        <div className="flex gap-3">
                          <dt className="sr-only">What we are building</dt>
                          <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-sky" aria-hidden="true" />
                          <dd>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-muted">What we&apos;re building</span>
                            <span className="mt-1 block leading-relaxed text-ink">{c.architecture}</span>
                          </dd>
                        </div>
                        <div className="flex gap-3 rounded-xl border border-accent/20 bg-accent-soft p-3.5">
                          <dt className="sr-only">What this demonstrates</dt>
                          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          <dd>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-accent">What it demonstrates</span>
                            <span className="mt-1 block font-medium leading-relaxed text-ink">{c.outcome}</span>
                          </dd>
                        </div>
                      </dl>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line pt-5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                          <FlaskConical className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          Internal Project — Demonstration
                        </span>
                        {link ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-accent"
                            aria-label={`${c.title}: ${link.label}`}
                          >
                            {link.label} <ArrowUpRight className="h-4 w-4" />
                          </a>
                        ) : isAssistant ? (
                          <button
                            type="button"
                            data-open-assistant=""
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-accent"
                            aria-label={`${c.title}: try the assistant on this page`}
                          >
                            Try the assistant <MessageSquare className="h-4 w-4" />
                          </button>
                        ) : (
                          <a
                            href="#contact"
                            data-open-project=""
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-accent"
                            aria-label={`${c.title}: discuss a similar build`}
                          >
                            Discuss a similar build <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted">
          Everything here is an internal project, prototype or experiment built by the Kesarin Tech team — not client
          work. Mockups are illustrative and use sample data, not real customer data.
        </p>
      </div>
    </section>
  );
}
