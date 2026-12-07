import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import type { TechStackItem } from "@/lib/site-data";

export function TechStack({ items }: { items: TechStackItem[] }) {
  return (
    <section id="stack" className="py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
        <SectionHeader
          eyebrow="Technology Stack"
          title="Proven Tools, Production-Grade Results"
          subtitle="We choose boring, battle-tested technology where reliability matters and cutting-edge AI where it creates leverage."
        />
        </Reveal>
        <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((t, i) => (
            <li
              key={t.id}
              className="theme-fade group flex flex-col justify-between rounded-xl border border-line bg-surface px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-canvas"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full transition-transform group-hover:scale-125 ${i % 3 === 0 ? "bg-accent" : "bg-sky"}`}
                  aria-hidden="true"
                />
                <span className="font-display text-[15px] font-bold text-ink">{t.name}</span>
              </div>
              <span className="mt-1.5 pl-4 text-xs text-muted">{t.category}</span>
            </li>
          ))}
          <li className="flex items-center justify-center rounded-xl border border-dashed border-line px-4 py-4 text-center text-xs font-medium text-muted">
            + the right tool for your stack
          </li>
        </ul>
      </div>
    </section>
  );
}
