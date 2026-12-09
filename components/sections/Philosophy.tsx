import { Reveal } from "@/components/ui/Reveal";

const PRINCIPLES = [
  {
    title: "Build with Purpose",
    body: "Technology should serve a clear business goal. We start with the problem — not the technology stack.",
  },
  {
    title: "Keep Things Simple",
    body: "Simple, well-structured systems are easier to use, maintain and extend than clever ones.",
  },
  {
    title: "Focus on Real Problems",
    body: "We would rather solve one real problem properly than build ten features nobody needs.",
  },
  {
    title: "Think Long Term",
    body: "We choose technology and architecture that can be supported for years — not trends that fade in months.",
  },
  {
    title: "Keep Learning",
    body: "Tools change quickly. We keep improving our craft so the work we ship keeps getting better.",
  },
];

/** Editorial principles list — deliberately quiet, numbered, and text-led. */
export function Philosophy() {
  return (
    <section id="philosophy" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <span className="h-px w-6 bg-accent" aria-hidden="true" />
            Our Philosophy
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Technology Built Around Real Problems
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            We don&apos;t start with a technology looking for a use case. We start with your workflow, your constraints,
            and the problem actually costing you time or money — then choose the simplest technology that solves it
            well.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <ol className="mt-12 border-t border-line">
            {PRINCIPLES.map((p, i) => (
              <li
                key={p.title}
                className="group grid gap-2 border-b border-line py-7 transition-colors duration-300 hover:bg-canvas sm:grid-cols-[80px_1fr_1.4fr] sm:items-baseline sm:gap-6 sm:px-4"
              >
                <span className="font-mono text-sm font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-xl font-bold tracking-tight text-ink">{p.title}</h3>
                <p className="max-w-xl text-[15px] leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
