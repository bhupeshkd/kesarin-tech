import { Plus } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { toJsonLd } from "@/lib/json-ld";

export const FAQS = [
  {
    q: "What types of websites do you develop?",
    a: "We develop professional business websites, startup websites, portfolio websites, landing pages, and service-based business websites — responsive on desktop and mobile, and easy to update. If your site needs more than pages, we can connect it to an admin panel, a CRM, or automation as part of the same project.",
  },
  {
    q: "Can you build a custom admin panel?",
    a: "Yes. We build custom administration systems for managing users and roles, website content, products and inventory, and business data from one central dashboard. Every panel is built around your actual workflows — tell us what you need to manage day to day and we'll scope a sensible first version.",
  },
  {
    q: "Do you develop e-commerce stores?",
    a: "Yes. We build online stores with product catalogues, shopping cart and checkout, payment gateway integration, order management, and inventory management. Share what you plan to sell and how you handle fulfilment, and we'll be straight about what a first version should include.",
  },
  {
    q: "Can you create internal dashboards for businesses?",
    a: "Yes. We build internal dashboards and business systems for sales and CRM tracking, employee management, inventory tracking, and business analytics — purpose-built around how your team actually works, so daily operations and performance monitoring take less manual effort.",
  },
  {
    q: "Do you provide WhatsApp and CRM automation?",
    a: "Yes. We build automation that connects your tools — for example capturing website enquiries into a CRM, automated follow-ups, and WhatsApp or email notifications — along with AI chatbots and assistants grounded in your own information. We're honest about what automation and AI can and can't reliably do, and keep a human in the loop where accuracy matters.",
  },
  {
    q: "Can multiple services be combined into one project?",
    a: "Yes. Many projects combine services — for example a business website with an admin panel, an online store with inventory management, or a website connected to a CRM with automated follow-ups. These are project combinations we scope together for your business, not pre-set packages.",
  },
  {
    q: "Can you build a solution based on my business requirements?",
    a: "Yes — that's exactly how we like to work. You don't need a finished specification. Bring the problem you're trying to solve, even in rough words, and we'll help you think through scope, feasibility, and a sensible first version before any development begins.",
  },
  {
    q: "Do you provide ongoing maintenance?",
    a: "Yes, support after launch can be agreed per project — fixes, small updates and monitoring as needed. Exactly what's included is defined in your agreement before we start, so there are no surprises later.",
  },
  {
    q: "How does your development process work?",
    a: "We follow one four-stage process: Discovery, Planning & Architecture, Development, and Delivery & Improvement. Each stage is described in the Process section above — you always know which stage your project is in and what comes next.",
  },
  {
    q: "How can I discuss a project with your team?",
    a: "Use the project inquiry form below or email us directly. Tell us what you're trying to achieve in a few sentences — we'll reply within 1–2 business days, ask the right questions, and agree next steps with you. No obligation.",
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
    <section id="faq" className="section-divider py-24 sm:py-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <SectionHeader
            align="left"
            eyebrow="FAQ"
            title="Common Questions"
            subtitle="Straight answers about what we do and how working with us works. Something else on your mind? Ask us directly."
          />
          <a href="#contact" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-accent">
            Ask a question →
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
