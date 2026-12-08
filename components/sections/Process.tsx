import { Compass, DraftingCompass, FlaskConical, Rocket, Wrench, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import type { ProcessStepItem } from "@/lib/site-data";

const STEP_ICONS: LucideIcon[] = [Compass, DraftingCompass, Wrench, FlaskConical, Rocket];

/** How We Work — 5 steps: horizontal on desktop, vertical timeline on mobile. */
export function Process({ steps }: { steps: ProcessStepItem[] }) {
  return (
    <section id="process" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="How We Work"
            title="A Clear, Honest Process"
            subtitle="No surprises. You always know what stage your project is at, what we're building next, and when you'll see it."
          />
        </Reveal>

        <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-5">
          <span
            aria-hidden="true"
            className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-brand/40 via-accent/60 to-brand/40 md:block"
          />
          <span aria-hidden="true" className="absolute bottom-6 left-7 top-7 w-px bg-gradient-to-b from-brand/40 via-accent/50 to-brand/20 md:hidden" />

          {steps.map((s, i) => {
            const Icon = STEP_ICONS[i % STEP_ICONS.length];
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
