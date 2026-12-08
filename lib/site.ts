export const SITE = {
  name: "Kesarin Tech",
  email: "hello@kesarintech.com",
  location: "India / Global Remote",
  /**
   * WhatsApp number in international format without "+" (e.g. "919876543210").
   * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local. When empty, the button opens
   * WhatsApp with a prefilled message and lets the visitor choose the chat.
   */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
} as const;

export function whatsappLink(message = "Hi Kesarin, I'd like to discuss a project.") {
  const text = encodeURIComponent(message);
  return SITE.whatsappNumber
    ? `https://wa.me/${SITE.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Services", href: "#services" },
  { label: "What We're Building", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/** Project-type options in the inquiry form (stored in leads.service_needed). */
export const SERVICE_OPTIONS = [
  "Custom Software Development",
  "AI & Intelligent Automation",
  "Web Development",
  "Business Technology Solution",
  "Something Else / Not Sure Yet",
] as const;

export const BUDGET_OPTIONS = ["< $1,000", "$1,000 – $3,000", "$3,000 – $7,500", "$7,500+", "Not sure yet"] as const;

export const ASSISTANT_GREETING =
  "Hi! I'm the Kesarin Tech assistant. Ask me what we build, how working with us works, or jump straight to a project inquiry.";

export const ASSISTANT_PROMPTS = [
  {
    chip: "What services do you offer?",
    answer:
      "We focus on four areas: custom software (business applications, dashboards, APIs), AI and intelligent automation, web development, and business technology solutions like CRM and integrations. Tell me what you're trying to achieve and I'll point you to the right place — or start a conversation in the inquiry form below.",
  },
  {
    chip: "How does working with you work?",
    answer:
      "In five stages: Discovery, Planning, Development, Testing, and Launch & Support. We agree scope and roadmap before building, and you can review progress as we go. Start with the short inquiry form and we'll reply with honest next steps.",
  },
  {
    chip: "Can I bring my own idea?",
    answer:
      "Absolutely — that's how we like to work. You don't need a finished specification. Describe the problem in a few sentences in the project inquiry form and we'll help you think through scope and a sensible first version.",
  },
] as const;
