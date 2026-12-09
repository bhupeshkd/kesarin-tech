import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS, SITE } from "@/lib/site";
import type { SiteSettings } from "@/lib/site-data";

/** Fallback contact details when settings are unavailable (e.g. /admin preview). */
const FALLBACK_SETTINGS: SiteSettings = {
  heroBadge: "",
  headline: "",
  headlineAccent: "",
  subheadline: "",
  primaryCtaLabel: "",
  primaryCtaHref: "#services",
  secondaryCtaLabel: "",
  secondaryCtaHref: "#contact",
  contactEmail: SITE.email,
  whatsappNumber: "",
  location: SITE.location,
  footerCopyright: "© 2026 Kesarin Tech. All rights reserved.",
  autoRotateSpeed: 0.65,
  showHudBadges: false,
};

const SERVICE_LINKS = [
  "Business Website Development",
  "Admin Panel Development",
  "E-commerce Development",
  "Internal Dashboards & Business Systems",
  "Business Automation & AI Solutions",
];

export function Footer({ settings = FALLBACK_SETTINGS }: { settings?: SiteSettings }) {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div>
          <Logo variant="full" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Kesarin Tech builds professional websites, admin panels, e-commerce stores, internal business
            systems, and practical automation &amp; AI solutions for growing businesses.
          </p>
          <p className="mt-3 text-sm font-semibold text-ink">Engineering Tomorrow. Building Today.</p>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-accent">
                {settings.contactEmail}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" /> {settings.location}
            </li>
          </ul>
        </div>

        <nav aria-label="Quick links">
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">Quick Links</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-muted hover:text-accent">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">Services</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {SERVICE_LINKS.map((s) => (
              <li key={s}>
                <a href="#services" className="text-muted hover:text-accent">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">Legal</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href="/privacy" className="text-muted hover:text-accent">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-muted hover:text-accent">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-1.5 px-5 py-6 text-center text-xs text-muted sm:px-8">
          <p>{settings.footerCopyright}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]">Engineering Tomorrow. Building Today.</p>
        </div>
      </div>
    </footer>
  );
}
