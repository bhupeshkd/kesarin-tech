import { ArrowRight, Compass, Layers } from "lucide-react";
import { HeroVisual } from "@/components/three/HeroVisual";
import type { SiteSettings, TechStackItem } from "@/lib/site-data";

/**
 * Scrolling technology strip pinned to the bottom of the hero, styled to the
 * site's premium theme: pill badges with soft shadows and a hover lift,
 * diamond separators, a fixed "Our Toolkit" label chip on the left (like a
 * news-ticker label, but in brand colours), a gradient accent hairline on
 * top, and soft edge fades. The track contains two identical copies of the
 * list and scrolls left by 50% on a loop (see `.ticker-track` in
 * globals.css). The second copy — and the label chip — are decorative and
 * hidden from assistive tech; the ticker pauses on hover / keyboard focus
 * and does not animate under `prefers-reduced-motion`.
 */
function TechTicker({ items }: { items: TechStackItem[] }) {
  const names = items.map((item) => item.name).filter(Boolean);
  if (names.length === 0) return null;
  // ~3.5s per item keeps the scroll readable, not rushed.
  const duration = `${Math.max(18, names.length * 3.5)}s`;
  const sequence = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {names.map((name, i) => (
        <li key={`${name}-${i}`} className="flex shrink-0 items-center">
          <span className="inline-flex items-center rounded-full border border-line bg-canvas px-4 py-2 font-display text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:text-accent hover:shadow-card">
            {name}
          </span>
          <span className="mx-5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent/70" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className="ticker relative overflow-hidden border-t border-line bg-gradient-to-b from-surface/70 to-canvas"
      aria-label={`Technologies we work with: ${names.join(", ")}`}
    >
      {/* Gradient accent hairline along the top edge */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent"
        aria-hidden="true"
      />
      {/* Fixed label chip — stays put while the badges scroll beneath it */}
      <div
        className="absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-surface via-surface/95 to-transparent pl-4 pr-12 sm:pl-8"
        aria-hidden="true"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-navy px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-card">
          <Layers className="h-3 w-3 text-accent" />
          Our Toolkit
        </span>
      </div>
      {/* Scrolling badges (edge-fade mask applies to the track only) */}
      <div className="overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="ticker-track flex w-max" style={{ animationDuration: duration }}>
          {sequence(false)}
          {sequence(true)}
        </div>
      </div>
    </div>
  );
}

/**
 * Renders the H1 with `accent` highlighted when it appears in the headline;
 * otherwise renders the headline plainly.
 */
function renderHeadline(headline: string, accent: string) {
  const a = (accent ?? "").trim();
  if (a && headline.includes(a)) {
    const idx = headline.indexOf(a);
    return (
      <>
        {headline.slice(0, idx)}
        <span className="text-accent">{a}</span>
        {headline.slice(idx + a.length)}
      </>
    );
  }
  return <>{headline}</>;
}

export function Hero({
  settings,
  techItems,
}: {
  settings: SiteSettings;
  techItems: TechStackItem[];
}) {
  const primaryHref = settings.primaryCtaHref.trim() || "#services";
  const secondaryHref = settings.secondaryCtaHref.trim() || "#contact";
  const hasTicker = techItems.length > 0;

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 hero-aurora" />
      <div className="pointer-events-none absolute inset-0 bg-blueprint [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div
        className={`relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-20 ${
          hasTicker ? "pb-14 lg:pb-16" : "pb-20 lg:pb-28"
        }`}
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {settings.heroBadge}
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl xl:text-[3.6rem]">
            {renderHeadline(settings.headline, settings.headlineAccent)}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{settings.subheadline}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={primaryHref}
              // A primary CTA pointing at the inquiry form opens it as a popup instead
              data-open-project={primaryHref === "#contact" ? "" : undefined}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-[15px] font-semibold text-accent-ink shadow-[0_10px_30px_-10px_rgba(249,115,22,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#a8380a] dark:hover:bg-[#ea6a0c]"
            >
              {settings.primaryCtaLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={secondaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-6 py-3.5 text-[15px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-brand/50"
            >
              <Compass className="h-4 w-4 text-brand" aria-hidden="true" />
              {settings.secondaryCtaLabel}
            </a>
          </div>
        </div>

        <HeroVisual autoRotateSpeed={settings.autoRotateSpeed} showHudBadges={settings.showHudBadges} />
      </div>

      {hasTicker && <TechTicker items={techItems} />}
    </section>
  );
}
