import { Compass, Eye, Target } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const PILLARS = [
  {
    icon: Eye,
    title: "Our Vision",
    body: "A world where even small and growing businesses can use modern software and AI thoughtfully — to work better, not just faster. We are building toward that one project at a time.",
  },
  {
    icon: Target,
    title: "Our Mission",
    body: "To build practical, reliable software and automation that solves real problems for the businesses we work with — starting small, proving value, and growing from there.",
  },
  {
    icon: Compass,
    title: "Our Engineering Philosophy",
    body: "Start with the problem, keep the system simple, and choose technology that can be supported for years. No cleverness for its own sake — clean, maintainable work that the next person can understand.",
  },
];

/**
 * About Kesarin Tech — text-led and honest about being a new company.
 * No fake team, history or metrics. Founder section stays text-only until
 * a real profile photo is provided.
 */
export function About() {
  return (
    <section id="about" className="border-t border-line bg-canvas py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              <span className="h-px w-6 bg-accent" aria-hidden="true" />
              About Kesarin Tech
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Built Because Good Software Shouldn&apos;t Be a Gamble.
            </h2>
            <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-muted sm:text-lg">
              <p>
                <span className="font-semibold text-ink">Why Kesarin Tech exists.</span> We started Kesarin Tech
                because too many small businesses are stuck between expensive agencies that overcomplicate everything
                and off-the-shelf tools that almost fit. We saw a gap for an engineering partner that listens first,
                builds practically, and charges honestly for work that actually solves the problem.
              </p>
              <p>
                We are a founder-led startup at the beginning of our journey — and we think that is a strength. Every
                project gets direct access to the person doing the work, our full attention, and a clear scope before
                we start. We would rather grow by doing good work than by claiming experience we don&apos;t have.
              </p>
              <p>
                Today we build custom software, modern web applications, and practical AI-powered automation for
                startups and growing businesses. If you bring us an idea, we will tell you honestly what it would
                take to build — and what it would take to maintain.
              </p>
            </div>

            <div className="mt-10 max-w-2xl rounded-2xl border border-line bg-surface p-6 sm:p-7">
              <div className="flex items-center gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white dark:bg-[#0e172a] dark:ring-1 dark:ring-[#38bdf8]/50"
                  aria-hidden="true"
                >
                  KT
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent">Founder-led</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-ink">A note from the founder</h3>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Kesarin Tech was founded on a simple belief: thoughtful engineering, clear communication and honest
                work can earn trust — one project at a time. When you contact us, you speak directly with the person
                responsible for the work, not a sales layer.
              </p>
              <p className="mt-4 text-sm font-semibold text-ink">— Founder, Kesarin Tech</p>
              <a href="#contact" className="mt-3 inline-flex text-sm font-semibold text-brand hover:text-accent">
                Talk to us directly →
              </a>
            </div>
          </Reveal>

          <div className="grid content-start gap-4">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 100}>
                <div className="theme-fade flex items-start gap-5 rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-canvas sm:p-7">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <p.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
