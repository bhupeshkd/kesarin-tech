"use client";

import { useEffect } from "react";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { PRESELECT_SERVICE_EVENT, ProjectInquiryForm } from "@/components/ProjectInquiryForm";
import type { SiteSettings } from "@/lib/site-data";
import { whatsappUrl } from "@/lib/site-helpers";

export function Contact({ settings }: { settings: SiteSettings }) {
  // Service "Discuss This Service" CTAs that navigate to #contact without
  // opening the modal (e.g. modal unmounted) still preselect the service.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const trigger = (e.target as Element | null)?.closest?.("[data-service]") as HTMLElement | null;
      const service = trigger?.getAttribute("data-service")?.trim();
      if (service) window.dispatchEvent(new CustomEvent(PRESELECT_SERVICE_EVENT, { detail: service }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <section id="contact" className="section-divider py-24 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: direct contact */}
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <span className="h-px w-6 bg-accent" aria-hidden="true" />
            Project Discovery
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Have an Idea? Let&apos;s Engineer It.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Whether you need a business website, an admin panel, an online store, an internal dashboard, or
            automation that connects your tools — tell us what you&apos;re trying to achieve. We&apos;ll reply personally,
            talk through scope and next steps, and be honest about timelines and costs.
          </p>

          <ul className="mt-9 space-y-4">
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-brand">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Email</p>
                <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-ink hover:text-accent">
                  {settings.contactEmail}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-brand">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Location</p>
                <p className="font-semibold text-ink">{settings.location}</p>
              </div>
            </li>
          </ul>

          <div className="mt-8 flex gap-3 rounded-2xl border border-accent/25 bg-accent-soft p-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <p className="text-sm leading-relaxed text-ink">
              <span className="font-semibold">We aim to reply within 1–2 business days</span> with honest next
              steps — no obligation, no pressure.
            </p>
          </div>

          {settings.whatsappNumber && (
            <a
              href={whatsappUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#06281a] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#20bd5a]"
            >
              <MessageCircle className="h-5 w-5" />
              Quick Chat on WhatsApp
            </a>
          )}
        </div>

        {/* Right: form */}
        <div className="theme-fade rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-9">
          <ProjectInquiryForm contactEmail={settings.contactEmail} />
        </div>
      </div>
    </section>
  );
}
