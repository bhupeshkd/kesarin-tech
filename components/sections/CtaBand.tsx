import { ArrowRight, CalendarCheck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

export function CtaBand() {
  return (
    <section aria-label="Book a strategy call" className="px-5 pb-4 sm:px-8">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-navy px-7 py-14 text-white sm:px-14 sm:py-16 dark:bg-[#0b1630] dark:ring-1 dark:ring-[#1e293b]">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_right,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">
              Free 30-minute strategy call
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Find the three automations that would pay for themselves this quarter.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Walk us through your workflow. You&apos;ll leave with a prioritized automation map — whether or not we
              build it together.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
            <a
              href="#contact"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-[15px] font-semibold text-white shadow-[0_12px_32px_-10px_rgba(249,115,22,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c]"
            >
              <CalendarCheck className="h-4 w-4" />
              Book a Strategy Call
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#work"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-[15px] font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
            >
              See Solution Blueprints
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
