import { Compass, DraftingCompass, Rocket, Wrench, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import type { ProcessStepItem } from "@/lib/site-data";

const STEP_ICONS: LucideIcon[] = [Compass, DraftingCompass, Wrench, Rocket];

/** Step icons by position; the final step (delivery) always gets the rocket. */
function iconFor(index: number, total: number): LucideIcon {
  if (index === total - 1) return Rocket;
  return STEP_ICONS[index % STEP_ICONS.length];
}

/**
 * Our Process — Discovery, Planning & Architecture, Development, Delivery & Improvement.
 * This is the one detailed description of the process; the FAQ and assistant only reference it.
 * Horizontal on desktop, vertical timeline on mobile. The step count comes
 * from the admin (canonically 4), so columns and the connecting line size to it.
 */
export function Process({ steps }: { steps: ProcessStepItem[] }) {
  const count = Math.max(steps.length, 1);
  // Gap between desktop columns (matches md:gap-5) and half a column width, so the
  // connecting line runs exactly from the first icon's centre to the last one's.
  const gap = "1.25rem";
  const halfColumn = `calc((100% - ${count - 1} * ${gap}) / ${count} / 2)`;

  return (
    <section id="process" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Our Process"
            title="A Clear, Honest Process"
            subtitle="No surprises. You always know what stage your project is at, what we're building next, and when you'll see it."
          />
        </Reveal>

        <ol
          className="relative mt-16 grid gap-10 md:grid-cols-[repeat(var(--steps),minmax(0,1fr))] md:gap-5"
          style={{ "--steps": count } as React.CSSProperties}
        >
          <span
            aria-hidden="true"
            style={{ left: halfColumn, right: halfColumn }}
            className="absolute top-7 hidden h-px bg-gradient-to-r from-brand/40 via-accent/60 to-brand/40 md:block"
          />
          <span aria-hidden="true" className="absolute bottom-6 left-7 top-7 w-px bg-gradient-to-b from-brand/40 via-accent/50 to-brand/20 md:hidden" />

          {steps.map((s, i) => {
            const Icon = iconFor(i, steps.length);
            const n = String(s.stepNumber).padStart(2, "0");
            return (
              <Reveal as="li" key={s.id} delay={i * 100} className="group relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
                <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line bg-canvas text-brand shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:border-accent/50 group-hover:text-accent">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="md:mt-6">
                  <span className="font-mono text-xs font-bold tracking-widest text-accent">{n}</span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted md:px-1">{s.description}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
