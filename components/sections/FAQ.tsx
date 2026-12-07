import { Plus } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { toJsonLd } from "@/lib/json-ld";

export const FAQS = [
  {
    q: "Are we limited to the services listed on this site?",
    a: "Not at all. The services shown are simply our most requested work. We build to your requirement, whether that's a mobile app, an internal tool or ERP module, an e-commerce platform, a data dashboard, a chatbot, or a system nobody has built before. Tell us the problem and we'll engineer the solution.",
  },
  {
    q: "How quickly can you start, and how long does a typical project take?",
    a: "Discovery can usually begin within a week. Focused automations (a lead-qualification agent or CRM journey) typically ship in 2–4 weeks; full web platforms typically run 4–8 weeks, with larger SaaS builds scoped individually and delivered in milestones you can review every week.",
  },
  {
    q: "Do we own the code, data, and AI workflows you build?",
    a: "Yes. On final payment you receive full ownership of the custom code, database, prompts, and automation logic, deployed to accounts you control. No platform lock-in and no recurring license fees to us.",
  },
  {
    q: "Which CRMs and tools can your AI agents integrate with?",
    a: "We build with GoHighLevel, plus any CRM, helpdesk, or messaging platform with an API or webhooks: email, WhatsApp, calendars, payment gateways, Supabase/PostgreSQL databases, and custom internal systems.",
  },
  {
    q: "How do you keep AI agents accurate and safe for customers?",
    a: "Agents are grounded in your approved knowledge, constrained to defined actions, and tested against real conversation scenarios before launch. Every hand-off to a human and every automated action is logged so you can audit and refine behaviour.",
  },
  {
    q: "What does support look like after launch?",
    a: "Every launch includes documentation, analytics, and a stabilization period. After that you can choose an optimization retainer for monitoring, model and prompt tuning, and new features, or take it fully in-house with our hand-over.",
  },
  {
    q: "We're outside India. Can you work with us?",
    a: "Absolutely. We are a remote-first team based in India, set up to work with businesses worldwide, with overlap hours for calls in US, UK, EU, and Middle East time zones.",
  },
];

export function FAQ() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section id="faq" className="py-24 sm:py-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <SectionHeader
            align="left"
            eyebrow="FAQ"
            title="Questions Teams Ask Before They Start"
            subtitle="Straight answers on timelines, ownership, integrations, and support. Still unsure? Ask us directly."
          />
          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-accent"
          >
            Ask a specific question →
          </a>
        </Reveal>

        <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {FAQS.map((f, i) => (
            <details key={f.q} className="group px-6 sm:px-7" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left">
                <span className="font-display text-base font-semibold text-ink sm:text-[17px]">{f.q}</span>
                <span className="faq-icon mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-muted transition-transform duration-300">
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="-mt-1 pb-6 pr-12 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
