import { Code2, Database, Plug, Server, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { TECH_GROUPS, type TechStackItem } from "@/lib/site-data";

const GROUP_ICONS: Record<string, LucideIcon> = {
  "AI & Automation": Sparkles,
  "Software Development": Code2,
  "Backend & APIs": Server,
  "Database & Infrastructure": Database,
  Integrations: Plug,
};

/**
 * Technology stack — the tools we genuinely work with, in five groups.
 * Five cards in one row on desktop; on tablets the first spans both columns
 * so the two-column grid fills evenly.
 */
export function TechStack({ items }: { items: TechStackItem[] }) {
  const groups = new Map<string, TechStackItem[]>();
  for (const item of items) {
    const key = (item.category ?? "").trim() || "Tools";
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  const known: readonly string[] = TECH_GROUPS;
  const ordered = [...known.filter((g) => groups.has(g)), ...[...groups.keys()].filter((g) => !known.includes(g))];

  return (
    <section id="stack" className="section-divider py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Our Technology Stack"
            title="Modern Technologies. Practical Architecture."
            subtitle="Established, well-supported tools we actually work with — chosen per project for reliability and ease of maintenance, not to fill a logo wall."
          />
        </Reveal>

        {ordered.length === 0 ? (
          <Reveal delay={100}>
            <p className="mt-12 rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-sm text-muted">
              Our technology list is being updated. Everything we build uses well-supported, mainstream tools.
            </p>
          </Reveal>
        ) : (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {ordered.map((group, gi) => {
              const Icon = GROUP_ICONS[group] ?? Wrench;
              // Tablet only: span the first card when that leaves the two-column grid evenly filled
              const wide = gi === 0 && ordered.length % 2 === 1;
              return (
                <Reveal key={group} delay={gi * 80} className={wide ? "sm:col-span-2 lg:col-span-1" : undefined}>
                  <div className="theme-fade h-full rounded-2xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-brand/30">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">{group}</h3>
                    </div>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {(groups.get(group) ?? []).map((t) => (
                        <li
                          key={t.id}
                          title={t.role}
                          className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-display text-sm font-semibold text-ink"
                        >
                          {t.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
