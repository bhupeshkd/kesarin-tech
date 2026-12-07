import {
  BarChart3,
  Bot,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
} from "lucide-react";
import { ArrowRight, Puzzle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightGroup } from "@/components/ui/SpotlightGroup";
import { BrowserScoreVisual, CodeWindowVisual } from "@/components/visuals/Mockups";
import type { ServiceItem } from "@/lib/site-data";

/** Maps the `icon` key stored in the DB (editable in /admin) to a Lucide icon. */
const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  code: Code2,
  globe: Globe,
  database: Database,
  cloud: Cloud,
  layers: Layers,
  sparkles: Sparkles,
  cpu: Cpu,
  workflow: Workflow,
  smartphone: Smartphone,
  chart: BarChart3,
  shield: ShieldCheck,
};

const CUSTOM_EXAMPLES = [
  "Mobile Apps",
  "Internal Tools & ERP",
  "E-commerce",
  "Data Dashboards",
  "Chatbots",
  "Booking Systems",
  "Legacy Modernization",
  "Anything Else You Need",
];

function iconFor(key: string): LucideIcon {
  return ICONS[(key ?? "").toLowerCase()] ?? Layers;
}

function AgentFlow() {
  const steps = [
    { icon: MessageSquareText, label: "Inbound lead" },
    { icon: Bot, label: "AI qualifies" },
    { icon: Workflow, label: "CRM journey" },
    { icon: Mic, label: "Voice follow-up" },
  ];
  return (
    <div className="mt-7 flex flex-wrap items-center gap-2" aria-hidden="true">
      {steps.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink">
            <s.icon className={`h-3.5 w-3.5 ${i === 1 ? "text-accent" : "text-brand"}`} />
            {s.label}
          </div>
          {i < steps.length - 1 && <span className="h-px w-4 bg-gradient-to-r from-brand/50 to-accent/70" />}
        </div>
      ))}
    </div>
  );
}

function InfraFlow() {
  const nodes = ["Supabase", "PostgreSQL", "Webhooks", "3rd-party APIs"];
  return (
    <div className="mt-7 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-hidden="true">
      {nodes.map((n, i) => (
        <div key={n} className="relative rounded-lg border border-line bg-canvas px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${i % 2 ? "bg-accent" : "bg-sky"}`} />
            <span className="font-mono text-[11px] text-muted">node_{String(i + 1).padStart(2, "0")}</span>
          </div>
          <p className="mt-1 text-xs font-semibold text-ink">{n}</p>
        </div>
      ))}
    </div>
  );
}

export function Services({ services }: { services: ServiceItem[] }) {
  return (
    <section id="services" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Capabilities"
            title="What We Build"
            subtitle="End-to-end digital infrastructure tailored to eliminate manual bottlenecks and accelerate revenue. These are our most requested builds, and every engagement is shaped around your exact requirement."
          />
        </Reveal>

        <SpotlightGroup className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, idx) => {
            const Icon = iconFor(s.icon);
            const spanClass = s.span === "wide" ? "lg:col-span-2" : "";
            return (
              <Reveal key={s.id} delay={(idx % 3) * 90} className={spanClass}>
              <article
                className="spotlight theme-fade group relative h-full overflow-hidden rounded-2xl border border-line bg-canvas p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-brand-soft text-brand transition-colors group-hover:border-accent/40 group-hover:text-accent">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink">{s.title}</h3>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{s.description}</p>
                {s.visual === "agents" && <AgentFlow />}
                {s.visual === "infra" && <InfraFlow />}
                {!s.visual && s.icon === "code" && <CodeWindowVisual />}
                {!s.visual && s.icon === "globe" && <BrowserScoreVisual />}
                {s.tags.length > 0 && (
                  <div className={`${s.visual ? "mt-5" : "mt-6"} flex flex-wrap gap-2`}>
                    {s.tags.map((chip) => (
                      <span key={chip} className="rounded-md bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-muted">
                        {chip}
                      </span>
                    ))}
                  </div>
                )}
                {s.visual === "infra" && <Cloud className="pointer-events-none absolute bottom-6 right-6 h-20 w-20 text-brand/[0.06]" />}
              </article>
              </Reveal>
            );
          })}
        </SpotlightGroup>

        <Reveal delay={120}>
          <div className="theme-fade relative mt-5 overflow-hidden rounded-2xl border border-dashed border-accent/40 bg-canvas p-7 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Puzzle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                    Have Something Different in Mind? We Build to Your Requirement.
                  </h3>
                  <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
                    There&apos;s no fixed menu. If your business needs it, we can engineer it, from a single automation to
                    a complete platform.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {CUSTOM_EXAMPLES.map((ex) => (
                      <span key={ex} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-muted">
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <a
                href="#contact"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c]"
              >
                Share Your Requirement
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
