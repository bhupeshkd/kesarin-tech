import { Reveal } from "@/components/ui/Reveal";
import { DeployTerminal } from "@/components/visuals/Mockups";
import { Gauge, KeyRound, Timer, Users } from "lucide-react";

const VALUES = [
  {
    icon: Gauge,
    title: "Sub-Second Performance",
    body: "Lean architectures, optimized queries, and edge delivery so every page and API responds instantly.",
    stat: "< 1s",
  },
  {
    icon: Timer,
    title: "24/7 Autonomous Workflows",
    body: "AI agents and automations that qualify leads, follow up, and report while your team sleeps.",
    stat: "24/7",
  },
  {
    icon: KeyRound,
    title: "100% Custom Ownership",
    body: "You own the code, data, and infrastructure. No platform lock-in, no black boxes.",
    stat: "100%",
  },
];

export function About() {
  return (
    <section id="about" className="border-t border-line bg-surface py-24 sm:py-28">
      <Reveal className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <span className="h-px w-6 bg-accent" aria-hidden="true" />
            Why BhuvTek Technologies
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Built by Engineers, Not Middlemen.
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
            <p>
              BhuvTek Technologies pairs senior-level full-stack architecture with practical AI automation. There are no
              account managers relaying messages and no outsourced hand-offs — you work directly with the people who
              design, build, and ship your system.
            </p>
            <p>
              That gives growing businesses direct access to builders who care about clean code, fast turnaround, and
              real business ROI — from the first discovery call to long after launch.
            </p>
          </div>
          <DeployTerminal />
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-canvas p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Users className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">Direct engineer access.</span> Every project gets a senior builder as
              its single point of contact.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {VALUES.map((v) => (
            <div
              key={v.title}
              className="theme-fade group flex items-start gap-5 rounded-2xl border border-line bg-canvas p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <v.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-bold text-ink">{v.title}</h3>
                  <span className="font-mono text-sm font-bold text-brand">{v.stat}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
