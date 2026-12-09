import { Compass, Lightbulb, Rocket } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const PRINCIPLES = [
  {
    icon: Compass,
    title: "Engineering with Purpose",
    body: "Technology should serve a clear business goal. We start with the problem — not the technology stack — and keep systems simple enough to maintain for years.",
  },
  {
    icon: Lightbulb,
    title: "Innovation Through Technology",
    body: "We explore new tools and techniques in our own prototypes, then bring only what genuinely works into client projects — practical innovation, not trends for their own sake.",
  },
  {
    icon: Rocket,
    title: "Building for the Future",
    body: "We are an emerging company, growing one project at a time. Every build is designed to be reliable today and extendable tomorrow, so the work we ship keeps getting better.",
  },
];

/**
 * About Kesarin Tech — text-led and honest about being a new company.
 * No fake team, history, metrics, or individuals: the company is presented
 * as a team effort, never as one person's story.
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
              Built on Curiosity. Driven by Innovation.
            </h2>
            <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-muted sm:text-lg">
              <p>
                <span className="font-semibold text-ink">Kesarin Tech is an emerging technology company</span> focused
                on building intelligent digital solutions. We combine software engineering, AI, and automation to solve
                practical business challenges.
              </p>
              <p>
                Our approach is simple: understand the problem, engineer the right solution, and continuously improve
                it. We believe meaningful technology should be practical, reliable, and built with purpose.
              </p>
              <p>
                We are a young company at the beginning of our journey — and we think that is a strength. Every project
                gets our full attention, direct communication, and a clear scope before we start. We would rather grow
                by doing good work than by claiming experience we don&apos;t have.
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
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent">How we work</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-ink">Direct, technical communication</h3>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Kesarin Tech was built on a simple belief: thoughtful engineering, clear communication and honest
                work can earn trust — one project at a time. When you contact us, you speak directly with the team
                doing the work, not a sales layer.
              </p>
              <a href="#contact" className="mt-3 inline-flex text-sm font-semibold text-brand hover:text-accent">
                Talk to us directly →
              </a>
            </div>
          </Reveal>

          <div className="grid content-start gap-4">
            {PRINCIPLES.map((p, i) => (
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
