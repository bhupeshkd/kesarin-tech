"use client";

import { useEffect, useRef, useState } from "react";
import { Mail, MapPin, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS } from "@/lib/site";
import type { SiteSettings } from "@/lib/site-data";

/** Fallback contact details when settings are unavailable (e.g. /admin preview). */
const FALLBACK_SETTINGS: SiteSettings = {
  heroBadge: "",
  headline: "",
  headlineAccent: "",
  subheadline: "",
  primaryCtaLabel: "",
  primaryCtaHref: "#contact",
  secondaryCtaLabel: "",
  secondaryCtaHref: "#services",
  contactEmail: "hello@bhuvtek.com",
  whatsappNumber: "",
  location: "India / Global Remote",
  footerCopyright: "© 2026 BhuvTek Technologies. All rights reserved.",
  autoRotateSpeed: 0.65,
  showHudBadges: true,
};

type LegalDoc = "privacy" | "terms";

/** Builds the legal copy with the live contact email injected. */
/** Builds the legal copy with the live contact email injected. */
function buildLegal(email: string): Record<LegalDoc, { title: string; updated: string; sections: { h: string; p: string }[] }> {
  return {
  privacy: {
    title: "Privacy Policy",
    updated: "January 1, 2026",
    sections: [
      {
        h: "Information we collect",
        p: "When you submit the Project Discovery form or contact us, we collect the details you provide: your name, work email, company or website, service interest, budget range, and project brief. We also collect basic, anonymized analytics about how the site is used.",
      },
      {
        h: "How we use it",
        p: "We use your information only to respond to your inquiry, prepare a technical roadmap or proposal, and deliver contracted services. We do not sell or rent personal data to third parties.",
      },
      {
        h: "Storage & security",
        p: "Inquiry data is stored in access-controlled systems with encryption in transit. Only team members working on your inquiry or project can access it.",
      },
      {
        h: "Your choices",
        p: `You can request access to, correction of, or deletion of your personal data at any time by emailing ${email}. We will respond within 30 days.`,
      },
      {
        h: "Cookies",
        p: "This site stores your light/dark theme preference in your browser's local storage. We do not use advertising cookies.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "January 1, 2026",
    sections: [
      {
        h: "Use of this website",
        p: "Content on this website is provided for general information about BhuvTek Technologies and its services. You agree not to misuse the site or attempt to disrupt its operation.",
      },
      {
        h: "Project engagements",
        p: "All client work is governed by a separate written agreement or statement of work that defines scope, timeline, fees, and acceptance criteria. Estimates shared before that agreement are non-binding.",
      },
      {
        h: "Intellectual property",
        p: "Unless otherwise agreed in writing, clients receive full ownership of the custom code and deliverables created for them upon final payment. Third-party and open-source components remain under their respective licenses.",
      },
      {
        h: "Limitation of liability",
        p: "BhuvTek Technologies is not liable for indirect or consequential damages arising from use of this website. Liability for project work is defined in the applicable client agreement.",
      },
      {
        h: "Contact",
        p: `Questions about these terms can be sent to ${email}.`,
      },
    ],
  },
  };
}


const SERVICES = [
  "AI Agents & Workflow Automation",
  "Full-Stack Web & SaaS Engineering",
  "High-Converting Business Websites",
  "Cloud, Databases & Integrations",
  "Custom Solutions On Request",
];

function LegalDrawer({ doc, settings, onClose }: { doc: LegalDoc | null; settings: SiteSettings; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const content = doc ? buildLegal(settings.contactEmail)[doc] : null;

  useEffect(() => {
    if (!doc) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [doc, onClose]);

  if (!content) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="legal-title">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-canvas shadow-2xl animate-slide-up sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-8">
          <div>
            <h2 id="legal-title" className="font-display text-xl font-bold text-ink">{content.title}</h2>
            <p className="mt-0.5 text-xs text-muted">Last updated {content.updated}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink hover:border-brand/50">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-6 overflow-y-auto px-6 py-6 sm:px-8">
          {content.sections.map((s) => (
            <section key={s.h}>
              <h3 className="font-semibold text-ink">{s.h}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Footer({ settings = FALLBACK_SETTINGS }: { settings?: SiteSettings }) {
  const [doc, setDoc] = useState<LegalDoc | null>(null);

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            An engineering-first software &amp; AI studio building custom AI agents, CRM automations, and high-performance
            web applications for growing businesses.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-accent">{settings.contactEmail}</a>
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
                <a href={l.href} className="text-muted hover:text-accent">{l.label}</a>
              </li>
            ))}
            <li>
              <a href="#contact" className="text-muted hover:text-accent">Contact</a>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">Services</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {SERVICES.map((s) => (
              <li key={s}>
                <a href="#services" className="text-muted hover:text-accent">{s}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">Legal</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <button type="button" onClick={() => setDoc("privacy")} className="text-muted hover:text-accent">Privacy Policy</button>
            </li>
            <li>
              <button type="button" onClick={() => setDoc("terms")} className="text-muted hover:text-accent">Terms of Service</button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted sm:flex-row sm:px-8">
          <p>{settings.footerCopyright}</p>
          <p className="font-mono">Engineered in India · Remote-first, worldwide</p>
        </div>
      </div>

      <LegalDrawer doc={doc} settings={settings} onClose={() => setDoc(null)} />
    </footer>
  );
}
