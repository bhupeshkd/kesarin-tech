import { Eye, Hourglass, Layers, Target, Crosshair, Flag } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const PRINCIPLES = [
  {
    icon: Target,
    title: "Build with Purpose",
    body: "Every feature should serve a clear business goal. We start with the problem, not the technology.",
  },
  {
    icon: Layers,
    title: "Keep Things Simple",
    body: "Simple systems are easier to use, maintain and extend. Complexity has to earn its place.",
  },
  {
    icon: Crosshair,
    title: "Focus on Real Problems",
    body: "We build what removes real friction for your team — not features for their own sake or passing trends.",
  },
  {
    icon: Hourglass,
    title: "Think Long Term",
    body: "Clean code and sensible architecture, so what we ship stays reliable as your business grows.",
  },
];

/**
 * About Kesarin Tech — one concise introduction, vision, mission and engineering
 * principles. Honest about being an early-stage company: no fake team, history,
 * metrics or individuals.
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
                <span className="font-semibold text-ink">Kesarin Tech is an early-stage technology company</span>{" "}
                building business websites, admin panels, e-commerce stores, internal systems and practical
                automation &amp; AI solutions. We combine software engineering with practical AI to solve everyday
                operational problems.
              </p>
              <p>
                We&apos;re new, and we say so. Instead of claiming experience we don&apos;t have, we let our work,
                our process and clear communication earn trust — one project at a time.
              </p>
            </div>

            <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
              <div className="theme-fade rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink">Our Vision</h3>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  Make modern software and AI more accessible and practical for businesses.
                </p>
              </div>
              <div className="theme-fade rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Flag className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink">Our Mission</h3>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  Build reliable digital solutions that solve real business problems.
                </p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">
                Our Engineering Principles
              </h3>
            </Reveal>
            <ul className="mt-5 grid gap-3">
              {PRINCIPLES.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 80}>
                  <div className="theme-fade flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors duration-300 hover:border-brand/30 sm:p-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <p.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-ink sm:text-lg">{p.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{p.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
