import { Plus } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { toJsonLd } from "@/lib/json-ld";

export const FAQS = [
  {
    q: "What services does Kesarin Tech offer?",
    a: "We focus on four areas: AI & workflow automation (practical AI assistants, LLM-powered features and workflow automation), custom software development (business applications, dashboards, backend systems and APIs), web applications (business websites and modern web apps), and business integrations (connecting CRM, messaging, payments and third-party APIs). The best way to know if we can help is to describe what you need — we'll be straight with you.",
  },
  {
    q: "Does Kesarin Tech work with startups and small businesses?",
    a: "Yes. As a new company ourselves, we understand starting small. We take on projects sized appropriately for startups and growing businesses, and we're transparent about scope and cost before work begins — no obligation, honest next steps.",
  },
  {
    q: "Can you build custom software?",
    a: "Yes — that's exactly how we like to work. You don't need a finished specification. Bring the problem you're trying to solve, even in rough words, and we'll help you think through scope, feasibility and a sensible first version.",
  },
  {
    q: "Do you provide AI automation solutions?",
    a: "Yes, within sensible limits. We build AI assistants, LLM-powered features and workflow automations grounded in your own information, with human oversight where accuracy matters. We're honest about what AI can and can't reliably do, and we won't promise magic.",
  },
  {
    q: "Do you provide ongoing maintenance?",
    a: "Yes, support after launch can be agreed per project — fixes, small updates and monitoring as needed. Exactly what's included is defined in your agreement before we start, so there are no surprises later.",
  },
  {
    q: "How does your development process work?",
    a: "In four clear steps: 1) Discover — we understand the business, requirements and challenges. 2) Strategize — we define the right technical approach and solution architecture. 3) Build — we develop, integrate and test the solution, with progress you can review. 4) Deliver & Improve — we deploy, gather feedback, and continuously improve it.",
  },
  {
    q: "How can I discuss a project with your team?",
    a: "Use the project inquiry form below, email us, or message us on WhatsApp if configured. Tell us what you're trying to achieve in a few sentences — we'll reply, ask the right questions, and agree next steps with you. No obligation. Have an idea? Let's engineer it together.",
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
