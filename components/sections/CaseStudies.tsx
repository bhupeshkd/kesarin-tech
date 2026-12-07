import { AlertTriangle, ArrowUpRight, Boxes, TrendingUp } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightGroup } from "@/components/ui/SpotlightGroup";
import { CrmDashboardMockup, OpsConsoleMockup, ShowroomMockup } from "@/components/visuals/Mockups";

/** One illustrative mockup per card, in display order (cases are editable in /admin). */
const CASE_VISUALS = [CrmDashboardMockup, ShowroomMockup, OpsConsoleMockup];
import type { CaseStudyItem } from "@/lib/site-data";

export function CaseStudies({ cases }: { cases: CaseStudyItem[] }) {
  return (
    <section id="work" className="border-y border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            align="left"
            eyebrow="Solution Blueprints"
            title="What We Can Build for You"
            subtitle="Reference architectures for common business bottlenecks, each framed by the challenge, our blueprint, and the outcome it's designed to deliver."
          />
          <a
            href="#contact"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:text-accent"
          >
            Discuss a build like this <ArrowUpRight className="h-4 w-4" />
          </a>
        </Reveal>

        <SpotlightGroup className="mt-14 grid gap-6 lg:grid-cols-3">
          {cases.map((c, i) => (
            <Reveal key={c.id} delay={i * 110}>
            <article
              className="spotlight theme-fade group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* visual header: coded product mockup */}
              <div className="relative h-64 overflow-hidden border-b border-line bg-gradient-to-br from-surface via-surface to-brand-soft px-6 pb-4 pt-[68px] dark:from-[#0b1630] dark:via-[#0b1426] dark:to-[#0e1d3a]">
                <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
                <div className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
                <div className="absolute left-5 top-4 flex items-center gap-2">
                  <span className="rounded-md border border-line bg-canvas/80 px-2 py-1 font-mono text-[10px] font-bold text-muted backdrop-blur">
                    BLUEPRINT {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="absolute right-5 top-3.5 rounded-lg border border-accent/30 bg-canvas/85 px-2.5 py-1 text-right backdrop-blur">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-muted">Target</p>
                  <p className="font-display text-lg font-bold leading-none text-accent">{c.metric}</p>
                  <p className="mt-0.5 text-[9px] font-medium text-muted">{c.metricLabel}</p>
                </div>
                <div className="relative h-full transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02]">
                  {(() => {
                    const Visual = CASE_VISUALS[i % CASE_VISUALS.length];
                    return <Visual />;
                  })()}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-display text-xl font-bold leading-snug text-ink">{c.title}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-brand">
                      {t}
                    </span>
                  ))}
                </div>

                <dl className="mt-6 space-y-5 text-sm">
                  <div className="flex gap-3">
                    <dt className="sr-only">The challenge</dt>
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    <dd>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-muted">The Challenge</span>
                      <span className="mt-1 block leading-relaxed text-ink">{c.problem}</span>
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">Our blueprint</dt>
                    <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-sky" aria-hidden="true" />
                    <dd>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-muted">Our Blueprint</span>
                      <span className="mt-1 block leading-relaxed text-ink">{c.architecture}</span>
                    </dd>
                  </div>
                  <div className="flex gap-3 rounded-xl border border-accent/20 bg-accent-soft p-3.5">
                    <dt className="sr-only">Target outcome</dt>
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <dd>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-accent">Target Outcome</span>
                      <span className="mt-1 block font-medium leading-relaxed text-ink">{c.outcome}</span>
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
            </Reveal>
          ))}
        </SpotlightGroup>

        <p className="mt-8 text-center text-xs text-muted">
          Blueprints show example systems and design targets, not results from past client projects. Every build is
          scoped and tailored to your requirement.
        </p>
      </div>
    </section>
  );
}
