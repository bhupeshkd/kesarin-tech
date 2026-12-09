import type { ComponentType } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Code2,
  Database,
  Globe,
  LayoutDashboard,
  ShoppingCart,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import {
  AdminPanelVisual,
  AutomationFlowVisual,
  BusinessWebsiteVisual,
  InternalDashboardVisual,
  StorefrontVisual,
} from "@/components/visuals/Mockups";
import type { ServiceItem } from "@/lib/site-data";

/** Maps the `icon` key stored in the DB (editable in /admin) to a Lucide icon. */
const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  code: Code2,
  globe: Globe,
  database: Database,
  "layout-dashboard": LayoutDashboard,
  "shopping-cart": ShoppingCart,
  chart: BarChart3,
  workflow: Workflow,
  sparkles: Sparkles,
};

/** Illustrative interface visual per service title (falls back to icon key). */
const VISUALS_BY_TITLE: Record<string, ComponentType> = {
  "Business Website Development": BusinessWebsiteVisual,
  "Admin Panel Development": AdminPanelVisual,
  "E-commerce Development": StorefrontVisual,
  "Internal Dashboards & Business Systems": InternalDashboardVisual,
  "Business Automation & AI Solutions": AutomationFlowVisual,
};

const VISUALS_BY_ICON: Record<string, ComponentType> = {
  globe: BusinessWebsiteVisual,
  "layout-dashboard": AdminPanelVisual,
  "shopping-cart": StorefrontVisual,
  chart: InternalDashboardVisual,
  workflow: AutomationFlowVisual,
  bot: AutomationFlowVisual,
};

function iconFor(key: string): LucideIcon {
  return ICONS[(key ?? "").toLowerCase()] ?? Code2;
}

function visualFor(s: ServiceItem): ComponentType | null {
  return VISUALS_BY_TITLE[s.title] ?? VISUALS_BY_ICON[(s.icon ?? "").toLowerCase()] ?? null;
}

/** Example project combinations — possibilities to scope together, not packages. */
const COMBINATIONS = [
  {
    title: "Business Website + Admin Panel",
    text: "Manage website content, enquiries, and business information from one place.",
  },
  {
    title: "E-commerce + Inventory Management",
    text: "Manage products, orders, stock, and customer information through connected systems.",
  },
  {
    title: "Website + CRM + Automation",
    text: "Capture enquiries, organize leads, automate follow-ups, and manage customer communication.",
  },
];

/** Supporting capabilities that can be included in a project where they fit. */
const ADDITIONAL_CAPABILITIES = [
  "Database Design & Management",
  "API Development & Integrations",
  "Payment Gateway Integration",
  "Third-Party Software Integration",
  "Website Maintenance & Support",
  "Technical Consulting",
];

export function Services({ services }: { services: ServiceItem[] }) {
  return (
    <section id="services" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="What We Do"
            title="Solutions Built Around Your Business."
            subtitle="From professional websites and custom management systems to e-commerce platforms and intelligent automation, we build practical digital solutions that help businesses operate and grow."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((s, idx) => {
            const Icon = iconFor(s.icon);
            const Visual = visualFor(s);
            const offerings = s.tags ?? [];
            return (
              <Reveal key={s.id} delay={(idx % 3) * 90} className={idx === services.length - 1 ? "md:col-span-2 xl:col-span-1" : ""}>
                <article className="theme-fade group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl sm:p-8">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent" aria-hidden="true" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-brand-soft text-brand transition-colors group-hover:border-accent/40 group-hover:text-accent">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-xs font-bold tracking-[0.18em] text-muted">
                      SERVICE {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
                  {Visual && (
                    <div className="mt-6">
                      <Visual />
                    </div>
                  )}
                  {offerings.length > 0 && (
                    <ul className="mt-6 space-y-2" aria-label={`${s.title} offerings`}>
                      {offerings.map((o) => (
                        <li key={o} className="flex items-start gap-2.5 text-sm text-ink">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-7">
                    <a
                      href="#contact"
                      data-service={s.title}
                      className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-accent"
                      aria-label={`Discuss ${s.title} with Kesarin Tech`}
                    >
                      Discuss This Service
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="theme-fade mt-10 rounded-2xl border border-line bg-canvas p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">More Than Individual Services</h3>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">
              Your business may need more than one solution. We can combine websites, admin panels, e-commerce systems,
              dashboards, and automation into one connected digital ecosystem.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {COMBINATIONS.map((c, i) => (
                <div key={c.title} className="rounded-xl border border-line bg-surface p-5">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                    Combination {String.fromCharCode(65 + i)}
                  </p>
                  <h4 className="mt-2 font-display text-base font-bold text-ink">{c.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{c.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              These are example project combinations, not packaged products — scope and pricing depend on your
              business requirements.
            </p>
          </div>
        </Reveal>

        <Reveal delay={160}>
          <div className="theme-fade mt-6 rounded-2xl border border-line bg-canvas p-6 sm:p-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent">Additional Capabilities</p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Practical supporting work we can include in a project where it fits your requirements.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {ADDITIONAL_CAPABILITIES.map((cap) => (
                <li key={cap} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink">
                  {cap}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
