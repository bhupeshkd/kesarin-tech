import {
  ArrowRight,
  Bot,
  Code2,
  Database,
  Globe,
  MessageSquareText,
  Mic,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CodeWindowVisual } from "@/components/visuals/Mockups";
import type { ServiceItem } from "@/lib/site-data";

/** Maps the `icon` key stored in the DB (editable in /admin) to a Lucide icon. */
const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  code: Code2,
  globe: Globe,
  database: Database,
};

const CAPABILITIES: Record<string, string[]> = {
  code: ["Business Applications", "Custom Dashboards", "Backend Systems", "API Development"],
  bot: ["AI Agents", "LLM-Powered Applications", "Workflow Automation", "Intelligent Business Processes"],
  globe: ["Business Websites", "Web Applications", "Responsive Interfaces", "Website Integrations"],
  database: ["CRM Solutions", "Process Automation", "Third-Party Integrations", "Digital Transformation"],
};

function iconFor(key: string): LucideIcon {
  return ICONS[(key ?? "").toLowerCase()] ?? Code2;
}

function AgentFlow() {
  const steps = [
    { icon: MessageSquareText, label: "Customer message" },
    { icon: Bot, label: "AI understands" },
    { icon: Workflow, label: "Workflow runs" },
    { icon: Mic, label: "Human follows up" },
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
  const nodes = ["CRM", "Database", "Webhooks", "External APIs"];
  return (
    <div className="mt-7 grid grid-cols-2 gap-2" aria-hidden="true">
      {nodes.map((n, i) => (
        <div key={n} className="rounded-lg border border-line bg-canvas px-3 py-2.5">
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
            eyebrow="What We Do"
            title="What We Do"
            subtitle="Four focused areas of work. We take on a small number of projects at a time and build them properly — starting with your idea, whatever stage it's at."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {services.map((s, idx) => {
            const Icon = iconFor(s.icon);
            const capabilities = CAPABILITIES[(s.icon ?? "").toLowerCase()] ?? s.tags;
            return (
              <Reveal key={s.id} delay={(idx % 2) * 90}>
                <article className="theme-fade group relative h-full overflow-hidden rounded-2xl border border-line bg-canvas p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl sm:p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-brand-soft text-brand transition-colors group-hover:border-accent/40 group-hover:text-accent">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
                  {s.visual === "agents" && <AgentFlow />}
                  {s.visual === "infra" && <InfraFlow />}
                  {!s.visual && (s.icon ?? "").toLowerCase() === "code" && <CodeWindowVisual />}
                  {capabilities.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Capabilities">
                      {capabilities.map((chip) => (
                        <li key={chip} className="rounded-md bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-muted">
                          {chip}
                        </li>
                      ))}
                    </ul>
                  )}
                  <a href="#contact" className="group/link mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-accent">
                    Discuss a project like this
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
