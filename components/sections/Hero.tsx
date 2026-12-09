import { ArrowRight, MessagesSquare } from "lucide-react";
import { HeroVisual } from "@/components/three/HeroVisual";
import type { SiteSettings } from "@/lib/site-data";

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

export function Hero({ settings }: { settings: SiteSettings }) {
  const primaryHref = settings.primaryCtaHref.trim() || "#services";
  const secondaryHref = settings.secondaryCtaHref.trim() || "#contact";

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 hero-aurora" />
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-20">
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
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(249,115,22,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#ea6a0c]"
            >
              {settings.primaryCtaLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={secondaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-6 py-3.5 text-[15px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-brand/50"
            >
              <MessagesSquare className="h-4 w-4 text-brand" />
              {settings.secondaryCtaLabel}
            </a>
          </div>
        </div>

        <HeroVisual autoRotateSpeed={settings.autoRotateSpeed} showHudBadges={settings.showHudBadges} />
      </div>
    </section>
  );
}
