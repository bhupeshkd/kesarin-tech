import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import type { TechStackItem } from "@/lib/site-data";

const GROUP_ORDER = ["Frontend", "Backend", "Database", "AI & Automation"];

/** Technology Ecosystem — tools grouped into logical categories, typographic labels. */
export function TechStack({ items }: { items: TechStackItem[] }) {
  const groups = new Map<string, TechStackItem[]>();
  for (const item of items) {
    const key = (item.category ?? "").trim() || "Tools";
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  const ordered = [...GROUP_ORDER.filter((g) => groups.has(g)), ...[...groups.keys()].filter((g) => !GROUP_ORDER.includes(g))];

  return (
    <section id="stack" className="section-divider py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Our Technology Stack"
            title="Modern Technologies. Practical Architecture."
            subtitle="We work with established, well-supported tools that are easy to maintain — and we choose the right one for each project rather than forcing a favourite stack."
          />
        </Reveal>

        {ordered.length === 0 ? (
          <Reveal delay={100}>
            <p className="mt-12 rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-sm text-muted">
              Our technology list is being updated. Everything we build uses well-supported, mainstream tools.
            </p>
          </Reveal>
        ) : (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ordered.map((group, gi) => (
              <Reveal key={group} delay={gi * 90}>
                <div className="theme-fade h-full rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-canvas">
                  <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">{group}</h3>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {(groups.get(group) ?? []).map((t) => (
                      <li
                        key={t.id}
                        className="rounded-lg border border-line bg-canvas px-3 py-1.5 font-display text-sm font-semibold text-ink"
                      >
                        {t.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
