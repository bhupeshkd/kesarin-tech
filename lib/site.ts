export const SITE = {
  name: "Kesarin Tech",
  email: "kesarintech@gmail.com",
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
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/** Project-type options in the inquiry form (stored in leads.service_needed). */
export const SERVICE_OPTIONS = [
  "Business Website Development",
  "Admin Panel Development",
  "E-commerce Development",
  "Internal Dashboards & Business Systems",
  "Business Automation & AI Solutions",
  "Something Else / Not Sure Yet",
] as const;

export const BUDGET_OPTIONS = ["₹10,000 – ₹25,000", "₹25,000 – ₹50,000", "₹50,000 – ₹1 Lakh", "₹1 Lakh+", "Not sure yet"] as const;

