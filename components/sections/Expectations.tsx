import { CheckCircle2 } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const EXPECTATIONS = [
  "Technical feasibility assessed honestly before anything is built",
  "Scope and cost agreed clearly before development begins",
  "Direct communication with the people doing the work",
  "Reviewable progress at each stage — no black box",
  "Clean, maintainable code you can actually own and extend",
  "No invented timelines, metrics or promises",
];

/**
 * What you can expect — trust-building section that states commitments
 * plainly. No client counts, statistics or testimonials: this is what
 * working with us is like, stated as a standard we hold ourselves to.
 */
export function Expectations() {
  return (
    <section id="expectations" className="border-t border-line bg-surface py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <SectionHeader
              align="left"
              eyebrow="Working With Us"
              title="What You Can Expect"
              subtitle="We are a young company, so instead of asking you to trust borrowed credentials, here is exactly how we work — plainly stated, and held to on every project."
            />
            <a href="#contact" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-accent">
              Discuss your project →
            </a>
          </Reveal>

          <Reveal delay={120}>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-canvas">
              {EXPECTATIONS.map((item) => (
                <li key={item} className="flex items-start gap-3.5 px-6 py-4.5 sm:px-7">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <span className="text-[15px] leading-relaxed text-ink">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
