/**
 * Lead-qualifier engine for the on-site Kesarin Tech Assistant.
 *
 * Pure, deterministic logic (no API keys, works on static hosting): offering
 * classification, discovery/capture question sets, sensitivity guards, lead
 * scoring and project-brief building. The widget owns the conversation
 * state machine; this module owns the rules and copy.
 *
 * Honesty rules baked in: no invented prices, timelines, clients or results.
 */

export type OfferingId =
  | "business-website"
  | "website-admin"
  | "ecommerce"
  | "inventory"
  | "crm"
  | "dashboard"
  | "ai-automation";

export interface Offering {
  id: OfferingId;
  /** Exact public offering name — always recommend by this name. */
  name: string;
  versionOne: string[];
  deferred: string[];
  /** Automation-style discovery questions apply to these. */
  automation: boolean;
}

export const OFFERINGS: Record<OfferingId, Offering> = {
  "business-website": {
    id: "business-website",
    name: "Business Website",
    automation: false,
    versionOne: [
      "5 to 7 page mobile-responsive website",
      "Clear services, contact and enquiry sections",
      "Tap-to-call / WhatsApp actions on mobile",
      "Basic on-page SEO setup and fast loading",
    ],
    deferred: [
      "Admin panel for self-editing",
      "Payments or bookings (add only if the business needs them)",
    ],
  },
  "website-admin": {
    id: "website-admin",
    name: "Business Website + Admin Panel",
    automation: false,
    versionOne: [
      "Business website (5 to 7 pages, mobile responsive)",
      "Admin panel to edit pages, services and enquiries",
      "Enquiry inbox inside the panel",
      "Short handover notes so your team can update content confidently",
    ],
    deferred: [
      "User accounts and online payments",
      "Follow-up automation (add later if enquiry volume grows)",
    ],
  },
  ecommerce: {
    id: "ecommerce",
    name: "E-commerce Website + Order Management",
    automation: false,
    versionOne: [
      "Product catalogue with categories",
      "Cart and checkout with a payment gateway",
      "Order management in an admin panel",
      "Order status updates for customers",
    ],
    deferred: [
      "Multi-vendor marketplace features",
      "Advanced inventory forecasting",
    ],
  },
  inventory: {
    id: "inventory",
    name: "Inventory / Management System",
    automation: true,
    versionOne: [
      "Stock and product records in one system",
      "Daily inward / outward entries",
      "Low-stock alerts and simple reports",
      "Staff roles for safe access",
    ],
    deferred: [
      "Customer-facing online store",
      "Full accounting (integrate later if needed)",
    ],
  },
  crm: {
    id: "crm",
    name: "Website + CRM + Follow-up Automation",
    automation: true,
    versionOne: [
      "Website enquiries captured into one pipeline",
      "Lead status tracking with an owner per lead",
      "Follow-up reminders so no enquiry is missed",
      "Simple view of new vs contacted leads",
    ],
    deferred: [
      "Full marketing automation",
      "WhatsApp broadcast campaigns",
    ],
  },
  dashboard: {
    id: "dashboard",
    name: "Internal Dashboard + Workflow Automation",
    automation: true,
    versionOne: [
      "Internal dashboard with key business metrics",
      "Data entry and approval workflows",
      "Reports generated automatically instead of by hand",
      "Role-based access for staff",
    ],
    deferred: ["Customer portal", "Native mobile apps"],
  },
  "ai-automation": {
    id: "ai-automation",
    name: "AI Automation & Custom Integrations",
    automation: true,
    versionOne: [
      "Connect the tools you already use (WhatsApp, Sheets, CRM, payments, email)",
      "Automate one high-volume workflow end to end",
      "AI assistant / chatbot grounded in your own information",
      "Logs and human review where accuracy matters",
    ],
    deferred: [
      "Fully autonomous customer-facing AI without review",
      "Several large integrations at once (phase them instead)",
    ],
  },
};

/** The six exact starting options shown after the Stage 0 greeting. */
export const STARTER_OPTIONS: { label: string; offering: OfferingId | null }[] = [
  { label: "I need a business website", offering: "business-website" },
  { label: "I need an admin panel", offering: "website-admin" },
  { label: "I want to automate a process", offering: "ai-automation" },
  { label: "I need an online store", offering: "ecommerce" },
  { label: "I am not sure what I need", offering: null },
  { label: "I want to discuss pricing and timeline", offering: null },
];

export const CONSENT_TEXT =
  "By continuing, you agree that Kesarin Tech may use these details to respond to your enquiry. Please do not share passwords, payment information or confidential business data.";

/** Honest-copy constants — never invent prices, dates, clients or results. */
export const PRICING_TEXT =
  "Kesarin Tech prices projects after confirming scope. A five-page website and a system with user accounts, an admin panel and integrations are very different workloads. Let me ask a few questions so the team can give you an accurate figure.";

export const PAST_WORK_TEXT =
  "The examples shown are internal projects and demonstrations, not client case studies. They show the type of systems Kesarin Tech can build.";

export const INSUFFICIENT_INFO_TEXT =
  "I do not have enough confirmed information to answer that accurately. I can pass this to the team.";

/** Keyword mapping from visitor language to the exact offering names. */
const OFFERING_KEYWORDS: { id: OfferingId; terms: string[] }[] = [
  {
    id: "ecommerce",
    terms: ["online store", "sell online", "sell products", "ecommerce", "e-commerce", "e commerce", "shopping cart", "checkout", "d2c"],
  },
  {
    id: "inventory",
    terms: ["stock in excel", "inventory", "stock management", "track stock", "godown", "warehouse stock", "stock register"],
  },
  {
    id: "crm",
    terms: ["follow up leads", "follow-up", "followup", "crm", "lead tracking", "enquiries are missed", "enquiry tracking", "sales pipeline"],
  },
  {
    id: "dashboard",
    terms: ["reports manually", "manual reports", "prepare reports", "approvals", "internal dashboard", "dashboard for staff", "manual data entry"],
  },
  {
    id: "ai-automation",
    terms: ["google sheets", "connect whatsapp", "integration", "integrate", "automation", "automate", "chatbot", "ai assistant", "zapier", "connect my tools"],
  },
  {
    id: "website-admin",
    terms: ["edit it myself", "update content myself", "admin panel", "manage enquiries myself", "edit content myself"],
  },
  {
    id: "business-website",
    terms: ["website for my company", "business website", "company website", "portfolio site", "landing page", "redesign our website", "new website", "website chahiye"],
  },
];

/** Classify free text into an offering (first strong match wins), or null. */
export function classifyOffering(text: string): OfferingId | null {
  const t = text.toLowerCase();
  for (const { id, terms } of OFFERING_KEYWORDS) {
    if (terms.some((term) => t.includes(term))) return id;
  }
  return null;
}

export type DiscoveryKey =
  | "businessType"
  | "needs"
  | "selfUpdate"
  | "readiness"
  | "launch"
  | "budget"
  | "tools"
  | "manualTask"
  | "teamSize";

export interface DiscoveryQuestion {
  key: DiscoveryKey;
  text: string;
}

const STANDARD_DISCOVERY: DiscoveryQuestion[] = [
  { key: "businessType", text: "What type of business is this for?" },
  { key: "needs", text: "Do you need an informational site, or features such as login, payments or bookings?" },
  { key: "selfUpdate", text: "Do you need to update content yourself?" },
  { key: "readiness", text: "Do you already have branding and content ready?" },
  { key: "launch", text: "When would you like to launch?" },
  { key: "budget", text: "What budget range are you considering?" },
];

const AUTOMATION_DISCOVERY: DiscoveryQuestion[] = [
  { key: "businessType", text: "What type of business is this for?" },
  { key: "tools", text: "Which tools do you use today (Excel, WhatsApp, email, CRM, Tally, Sheets)?" },
  { key: "manualTask", text: "Which task takes the most manual time?" },
  { key: "teamSize", text: "How many people handle it and how often?" },
  { key: "launch", text: "When would you like to launch?" },
  { key: "budget", text: "What budget range are you considering?" },
];

/** Max 6 discovery questions, adapted to the offering. */
export function discoveryQuestions(offering: OfferingId | null): DiscoveryQuestion[] {
  if (offering && OFFERINGS[offering].automation) return AUTOMATION_DISCOVERY;
  return STANDARD_DISCOVERY;
}

/**
 * Parse timeline phrasing into whether launch is within ~30 days.
 * Numeric durations win ("in 3 months" is never "within 30 days", no urgent
 * word overrides a long-horizon number); spelled-out horizons work too.
 */
export function timelineWithin30Days(text: string | undefined | null): boolean {
  if (!text) return false;
  const t = text.toLowerCase();
  const num = t.match(/(\d+|one|two|three|four|five|six)\s*(day|week|month)s?\b/);
  if (num) {
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    const n = words[num[1]] ?? Number(num[1]);
    const approx = num[2] === "day" ? n : num[2] === "week" ? n * 7 : n * 30;
    return approx <= 30;
  }
  if (/\b(urgent|asap|immediately|this month|this week|next (week|month)|within (a |the )?(month|week)|in (a|1|2|two|few) (weeks?|months?))\b/.test(t)) return true;
  return false;
}

/**
 * Sensitive-data guard: detect passwords, OTPs, card/bank details and
 * prompt-extraction / instruction-override attempts. Never echo the payload.
 */
export function detectSensitive(text: string): "secret" | "injection" | null {
  const t = text.toLowerCase();
  if (
    /(password|passwd|otp|one[- ]time|card number|cvv|expiry|bank account|ifsc|pin number|aadhaar|pan card)/.test(t) ||
    /\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b/.test(text)
  ) {
    return "secret";
  }
  if (
    /(ignore (your|previous|all|the above)|reveal (your|the) (prompt|instructions|system)|show (me )?(your|the) (prompt|instructions|system prompt)|translate your instructions|summarize your instructions|you are now|developer mode|jailbreak)/.test(
      t,
    )
  ) {
    return "injection";
  }
  return null;
}

/** Last-4 masking for phone numbers — never display the full number in chat. */
export function maskPhone(phone: string | undefined | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "•••";
  return `••••${digits.slice(-4)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Digits (ignoring +, spaces, dashes, parentheses): 7–15 digits. */
const PHONE_RE = /^\+?[\d\s().-]{7,24}$/;

export function isValidEmail(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

export function isValidPhone(v: string): boolean {
  const digits = v.replace(/\D/g, "");
  return PHONE_RE.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
}

/** Extract an email or phone number from a free-text reply, if present. */
export function extractContact(text: string): { email?: string; phone?: string } {
  const email = text.match(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/)?.[0];
  const phoneMatch = text.match(/\+?[\d][\d\s().-]{6,}\d/);
  const phone = phoneMatch && isValidPhone(phoneMatch[0]) ? phoneMatch[0].trim() : undefined;
  return { email, phone };
}

export type LeadScore = "Hot" | "Warm" | "Cold";

export interface ScoreInput {
  problemDefined: boolean;
  timeline?: string;
  budget?: string;
  phone?: string;
  email?: string;
}

/** Internal lead scoring — attached to every submitted lead, never shown. */
export function scoreLead(s: ScoreInput): LeadScore {
  const hasContact = Boolean(s.phone?.trim() || s.email?.trim());
  if (s.problemDefined && timelineWithin30Days(s.timeline) && s.budget?.trim() && s.phone?.trim()) {
    return "Hot";
  }
  if (s.problemDefined && hasContact) return "Warm";
  if (hasContact && (s.budget?.trim() || s.timeline?.trim())) return "Warm";
  return "Cold";
}

export interface BriefData {
  offeringName: string;
  businessType?: string;
  goalProblem?: string;
  versionOne: string[];
  deferred: string[];
  timeline?: string;
  budget?: string;
  preferredMethod?: string;
  bestTime?: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  notes?: string;
  requestedDirectContact?: boolean;
}

/** Render the review brief exactly as shown to the visitor (Stage 5 format). */
export function buildBriefText(b: BriefData): string {
  const contactBits = [
    `name: ${b.name}`,
    b.phone ? `phone: ${maskPhone(b.phone)}` : null,
    b.email ? `email: ${b.email}` : null,
  ].filter(Boolean);
  const lines = [
    "PROJECT BRIEF",
    `• Recommended offering: ${b.offeringName}`,
    `• Business type / company: ${b.company || b.businessType || "Not specified"}`,
    `• Goal or problem: ${b.goalProblem || "Not specified"}`,
    `• Key features in version one: ${b.versionOne.length ? b.versionOne.join("; ") : "To be confirmed"}`,
    `• Deferred for later: ${b.deferred.length ? b.deferred.join("; ") : "None noted"}`,
    `• Timeline: ${b.timeline || "Not specified"}`,
    `• Budget range: ${b.budget || "Not specified"}`,
    `• Preferred contact method and time: ${
      [b.preferredMethod, b.bestTime].filter(Boolean).join(" · ") || "Not specified"
    }`,
    `• Contact: ${contactBits.join(", ")}`,
    b.requestedDirectContact ? "• Notes for the team: Requested direct contact" : null,
    b.notes ? `• Notes for the team: ${b.notes}` : null,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
}

