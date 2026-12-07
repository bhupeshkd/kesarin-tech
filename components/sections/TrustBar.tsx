import { Clock, Gauge, KeyRound, Milestone } from "lucide-react";
import type { TechStackItem } from "@/lib/site-data";

/** Commitments (not vanity metrics) — each one is something we contractually deliver. */
const COMMITMENTS = [
  { icon: Clock, value: "24h", label: "Reply with a technical roadmap" },
  { icon: Gauge, value: "<120ms", label: "API latency target" },
  { icon: KeyRound, value: "100%", label: "Code & IP ownership" },
  { icon: Milestone, value: "Weekly", label: "Milestone demos" },
];

export function TrustBar({ stack }: { stack: TechStackItem[] }) {
  const names = stack.map((s) => s.name);
  return (
    <section aria-label="Delivery commitments" className="relative border-y border-line bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-line px-5 sm:px-8 lg:grid-cols-4 lg:divide-x">
        {COMMITMENTS.map((c) => (
          <div key={c.label} className="flex items-center gap-4 py-7 lg:justify-center lg:px-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-accent">
              <c.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-xl font-bold leading-none text-ink">{c.value}</p>
              <p className="mt-1.5 text-xs font-medium text-muted">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      {names.length > 0 && (
        <div className="border-t border-line py-5">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 sm:px-8">
            <p className="hidden shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted md:block">
              Built with
            </p>
            <div className="marquee relative flex-1 overflow-hidden" aria-label={`Technologies: ${names.join(", ")}`}>
              <ul className="marquee-track" aria-hidden="true">
                {[...names, ...names].map((n, i) => (
                  <li key={`${n}-${i}`} className="flex items-center gap-3 px-6 font-display text-base font-semibold text-muted/80">
                    <span className={`h-1.5 w-1.5 rounded-full ${i % 3 === 0 ? "bg-accent" : "bg-sky"}`} />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
