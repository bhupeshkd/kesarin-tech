import { Compass, DraftingCompass, Wrench, FlaskConical, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const STEPS: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: Compass,
    title: "Understand",
    body: "We start by understanding the problem, the people affected by it, and what success would actually look like — before talking about technology.",
  },
  {
    icon: DraftingCompass,
    title: "Architect",
    body: "We choose a simple, maintainable technical approach that fits the problem and your constraints — no over-engineering, no fashionable complexity.",
  },
  {
    icon: Wrench,
    title: "Engineer",
    body: "We build carefully, in reviewable stages, with clean code and sensible defaults so the system stays understandable as it grows.",
  },
  {
    icon: FlaskConical,
    title: "Refine",
    body: "We test, gather feedback, and refine — fixing what reality reveals rather than defending the first version.",
  },
];

/**
 * Our approach — how a piece of work moves from a problem to a dependable
 * system. Deliberately separate from the delivery Process section: this is
 * the engineering mindset, that is the engagement steps.
 */
export function Approach() {
  return (
    <section id="approach" className="border-t border-line bg-canvas py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Our Approach"
            title="Built with Purpose. Engineered for Impact."
            subtitle="Every project follows the same engineering discipline — whether it's a small automation or a full application."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <div className="theme-fade group h-full rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-canvas sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-muted/70">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
