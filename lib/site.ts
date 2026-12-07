export const SITE = {
  name: "BhuvTek Technologies",
  email: "hello@bhuvtek.com",
  location: "India / Global Remote",
  /**
   * WhatsApp number in international format without "+" (e.g. "919876543210").
   * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local. When empty, the button opens
   * WhatsApp with a prefilled message and lets the visitor choose the chat.
   */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
} as const;

export function whatsappLink(message = "Hi BhuvTek, I'd like to discuss a project.") {
  const text = encodeURIComponent(message);
  return SITE.whatsappNumber
    ? `https://wa.me/${SITE.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Solutions", href: "#work" },
  { label: "Tech Stack", href: "#stack" },
  { label: "About", href: "#about" },
] as const;

export const SERVICE_OPTIONS = [
  "AI Agents & CRM Automation",
  "Full-Stack Web / SaaS App",
  "Business Website / Showroom",
  "Custom API / Integration",
  "Custom Solution (Tell Us Your Requirement)",
] as const;

export const BUDGET_OPTIONS = ["< $1,000", "$1,000 – $3,000", "$3,000 – $7,500", "$7,500+"] as const;
