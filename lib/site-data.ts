
import { createAnonClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SITE as CONTENT_SITE } from "@/lib/site";

const HERO_COPY = {
  badge: "SOFTWARE DEVELOPMENT · AI · AUTOMATION",
  subheadline:
    "We build intelligent software, AI-powered solutions, and automation systems that help businesses operate smarter, move faster, and grow confidently.",
} as const;
import type {
  CaseStudyRow,
  ProcessStepRow,
  ServiceRow,
  SiteSettingsRow,
  TechStackRow,
} from "@/lib/supabase/types";

export { whatsappUrl } from "@/lib/site-helpers";

/**
 * Public-site data layer.
 *
 * Every getter reads from Supabase with the anon key and falls back to the
 * hard-coded defaults in lib/content.ts + lib/site.ts when Supabase is not
 * configured, the tables are empty, or a query fails — so the public site
 * always renders complete content.
 */

export interface SiteSettings {
  heroBadge: string;
  headline: string;
  headlineAccent: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  contactEmail: string;
  whatsappNumber: string;
  location: string;
  footerCopyright: string;
  autoRotateSpeed: number;
  showHudBadges: boolean;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  heroBadge: HERO_COPY.badge,
  headline: "Engineering Tomorrow. Building Today.",
  headlineAccent: "Building Today",
  subheadline: HERO_COPY.subheadline,
  primaryCtaLabel: "Let's Build Something",
  primaryCtaHref: "#contact",
  secondaryCtaLabel: "Explore Our Work",
  secondaryCtaHref: "#work",
  contactEmail: CONTENT_SITE.email,
  whatsappNumber: CONTENT_SITE.whatsappNumber,
  location: CONTENT_SITE.location,
  footerCopyright: "© 2026 Kesarin Tech. All rights reserved.",
  autoRotateSpeed: 0.65,
  showHudBadges: false,
};

function pick(value: string | null | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  return v.length > 0 ? v : fallback;
}

/**
 * Stale-database guard.
 *
 * The public site reads content from Supabase at build time (GitHub Pages)
 * or via ISR (server deploy). If the database still holds pre-rebrand rows
 * (old brand name/email, headline, legacy service titles, or numeric
 * "performance metric" copy on case studies), those stale strings must NOT
 * reach the public site — this codebase is the verified source of truth.
 *
 * Genuine current content continues to win for every field that passes:
 * legitimately edited emails, headlines, subheadlines, footers, service
 * rows, tech rows and internal-build entries all render as stored. Once
 * `supabase/update-website-redesign.sql` has been run against the live
 * database, these checks simply stop matching anything.
 */
const STALE_BRAND_RE = /bhuv-?tek/i;
/** Retired-brand addresses that must never be presented publicly. */
const STALE_EMAIL_RE = /bhuvtek|bhuv-?tek/i;
/**
 * Copy from previous positionings that must not reach the public site if
 * the database still holds it: "founder-led" framing (the brief is
 * company-focused, no founder emphasis), the old hero headline/CTAs, and
 * the intermediate "Engineering Intelligent Software & AI Solutions." /
 * "Discuss Your Project" positioning. `supabase/update-brand-positioning.sql`
 * rewrites these rows for good; until it runs, the verified defaults below
 * render instead.
 */
const SUPERSEDED_COPY_RE =
  /founder[- ]led|technology built with purpose|built with purpose|start a project|start your project|start a conversation|explore solutions|engineering intelligent software|scale your business|discuss your project|& ai studio|measurable growth/i;
/** Numeric performance claims (latency, test counts, percentages) that are
 *  not verified measurements — never render them as facts. */
const UNSUPPORTED_CLAIM_RE =
  /(\d+\s*(tests?|passed|ms\b|milliseconds?|%|percent)|p95|p99|latency|reduction in|24\/7)/i;

/** True when a string still carries the retired brand or an unverified claim. */
function isStalePublicString(value: string | null | undefined): boolean {
  const v = (value ?? "").trim();
  if (!v) return false;
  return STALE_BRAND_RE.test(v) || UNSUPPORTED_CLAIM_RE.test(v);
}

/** True when a string carries superseded positioning copy (old headline/CTAs). */
function isSupersededCopy(value: string | null | undefined): boolean {
  const v = (value ?? "").trim();
  if (!v) return false;
  return SUPERSEDED_COPY_RE.test(v);
}

/**
 * Pick a DB field, falling back to the verified default when superseded,
 * stale (retired brand / unverified claims) or empty. Checking staleness
 * here too is what stops pre-rebrand rows (e.g. a "BhuvTek Technologies"
 * subheadline) from leaking onto the live site before the migration runs.
 */
function trustedCopy(value: string | null | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  if (!v || isSupersededCopy(v) || isStalePublicString(v)) return fallback;
  return v;
}

/** Pick a DB field, falling back to the verified default when stale/empty. */
function trusted(value: string | null | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  if (!v || isStalePublicString(v)) return fallback;
  return v;
}

/** Email is trusted unless it is the retired-brand address. */
function trustedEmail(value: string | null | undefined): string {
  const v = (value ?? "").trim();
  if (!v || STALE_EMAIL_RE.test(v)) return DEFAULT_SETTINGS.contactEmail;
  // Shown publicly: keep it in the brand's lowercase form (Gmail addresses are case-insensitive)
  return v.toLowerCase();
}

/** Footer copyright: keep the DB value, but never a retired-brand line. */
function trustedCopyright(value: string | null | undefined): string {
  const v = (value ?? "").trim();
  if (!v || STALE_BRAND_RE.test(v)) return DEFAULT_SETTINGS.footerCopyright;
  return v;
}

function rowToSettings(row: SiteSettingsRow | null): SiteSettings {
  if (!row) return DEFAULT_SETTINGS;
  // Canonical CTA pairing: when a stored label is superseded/empty and falls
  // back to the verified label, its stored href is stale too (e.g. the old
  // "Explore Solutions" → "#services"), so force the canonical href.
  const primaryCtaLabel = trustedCopy(
    row.primary_cta_label,
    DEFAULT_SETTINGS.primaryCtaLabel,
  );
  const secondaryCtaLabel = trustedCopy(
    row.secondary_cta_label,
    DEFAULT_SETTINGS.secondaryCtaLabel,
  );
  return {
    // Hero copy rejects superseded positioning (old headline/CTAs/founder-led
    // badge+subheadline) as well as stale/unsupported strings, so the live
    // site shows the new positioning even before the DB migration runs.
    heroBadge: trustedCopy(row.hero_badge, DEFAULT_SETTINGS.heroBadge),
    headline: trustedCopy(row.headline, DEFAULT_SETTINGS.headline),
    headlineAccent: trustedCopy(
      row.headline_accent,
      DEFAULT_SETTINGS.headlineAccent,
    ),
    subheadline: trustedCopy(row.subheadline, DEFAULT_SETTINGS.subheadline),
    primaryCtaLabel,
    primaryCtaHref:
      primaryCtaLabel === DEFAULT_SETTINGS.primaryCtaLabel
        ? DEFAULT_SETTINGS.primaryCtaHref
        : trustedCopy(row.primary_cta_href, DEFAULT_SETTINGS.primaryCtaHref),
    secondaryCtaLabel,
    secondaryCtaHref:
      secondaryCtaLabel === DEFAULT_SETTINGS.secondaryCtaLabel
        ? DEFAULT_SETTINGS.secondaryCtaHref
        : trustedCopy(row.secondary_cta_href, DEFAULT_SETTINGS.secondaryCtaHref),
    contactEmail: trustedEmail(row.contact_email),
    whatsappNumber:
      (row.whatsapp_number ?? "").replace(/[^\d]/g, "") ||
      DEFAULT_SETTINGS.whatsappNumber,
    location: trusted(row.location, DEFAULT_SETTINGS.location),
    footerCopyright: trustedCopyright(row.footer_copyright),
    autoRotateSpeed:
      typeof row.auto_rotate_speed === "number" &&
      Number.isFinite(row.auto_rotate_speed)
        ? row.auto_rotate_speed
        : DEFAULT_SETTINGS.autoRotateSpeed,
    // HUD badges carry decorative "AI & Automation / Interactive model"
    // chips. Keep them off publicly — a stale `true` from the old design
    // must not resurrect them. (Validated admins can still see the hero
    // visual itself; the badges are pure decoration.)
    showHudBadges: false,
  };
}

/** Singleton row from `site_settings` (id = 1), merged over defaults. */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return rowToSettings(data as SiteSettingsRow);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  span: "normal" | "wide";
  tags: string[];
  visual: "agents" | "infra" | null;
  isActive: boolean;
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "default-business-website",
    title: "Business Website Development",
    description:
      "Professional websites designed to establish your online presence, showcase your business, and turn visitors into potential customers.",
    icon: "globe",
    span: "normal",
    tags: [
      "Corporate & Business Websites",
      "Startup Websites",
      "Portfolio Websites",
      "Landing Pages",
      "Service-Based Business Websites",
      "Responsive Website Redesigns",
    ],
    visual: null,
    isActive: true,
  },
  {
    id: "default-admin-panel",
    title: "Admin Panel Development",
    description:
      "Custom administration systems that help businesses manage their website, application, users, content, and business data from one central dashboard.",
    icon: "layout-dashboard",
    span: "normal",
    tags: [
      "Custom Admin Dashboards",
      "User & Role Management",
      "Content Management Systems",
      "Product & Inventory Management",
      "Data Management",
      "Reporting & Administration Tools",
    ],
    visual: null,
    isActive: true,
  },
  {
    id: "default-ecommerce",
    title: "E-commerce Development",
    description:
      "Feature-rich online stores that help businesses showcase products, manage orders, accept payments, and sell online.",
    icon: "shopping-cart",
    span: "normal",
    tags: [
      "Custom E-commerce Websites",
      "Product Catalogues",
      "Shopping Cart & Checkout",
      "Payment Gateway Integration",
      "Order Management",
      "Inventory Management",
    ],
    visual: null,
    isActive: true,
  },
  {
    id: "default-internal-systems",
    title: "Internal Dashboards & Business Systems",
    description:
      "Purpose-built business applications that help teams organize daily operations, monitor performance, and manage information efficiently.",
    icon: "chart",
    span: "normal",
    tags: [
      "Sales & CRM Dashboards",
      "Employee Management Systems",
      "Inventory Tracking Systems",
      "Business Analytics Dashboards",
      "Internal Management Portals",
      "Custom Business Applications",
    ],
    visual: null,
    isActive: true,
  },
  {
    id: "default-automation-ai",
    title: "Business Automation & AI Solutions",
    description:
      "Intelligent automation systems that connect business tools, automate repetitive tasks, and improve customer communication.",
    icon: "workflow",
    span: "normal",
    tags: [
      "CRM & Lead Management Automation",
      "WhatsApp & Email Automation",
      "AI Chatbots & Assistants",
      "Automated Follow-up Systems",
      "Workflow Automation",
      "API & Third-Party Integrations",
    ],
    visual: null,
    isActive: true,
  },
];

/**
 * Legacy service titles from earlier positionings. When a stored row still
 * carries one of these (or its description contains retired-brand text /
 * unverified numeric claims), the whole row is untrusted and the verified
 * defaults render instead. The current five titles (Business Website
 * Development, Admin Panel Development, E-commerce Development, Internal
 * Dashboards & Business Systems, Business Automation & AI Solutions) pass
 * through untouched.
 */
const LEGACY_SERVICE_TITLES = new Set([
  "ai & intelligent automation",
  "ai agents & workflow automation",
  "full-stack web & saas engineering",
  "high-converting business websites",
  "cloud, databases & system integrations",
  "business technology solutions",
  "web development",
  // Superseded by the five-service structure (2026 services restructure):
  "ai & workflow automation",
  "custom software development",
  "web applications",
  "business integrations",
]);

function isTrustedServiceRow(r: ServiceRow): boolean {
  const title = (r.title ?? "").trim();
  if (!title || LEGACY_SERVICE_TITLES.has(title.toLowerCase())) return false;
  if (isStalePublicString(title) || isStalePublicString(r.description)) return false;
  if (isSupersededCopy(r.description)) return false;
  return true;
}

/** Active services, ordered. Falls back to defaults. */
export async function getServices(): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_SERVICES;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_SERVICES;
    const rows = data as ServiceRow[];
    // Any stale row poisons the set: render the verified five instead of
    // mixing new copy with legacy titles/claims.
    if (rows.some((r) => !isTrustedServiceRow(r))) return DEFAULT_SERVICES;
    return rows.slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      icon: (r.icon ?? "layers").toLowerCase(),
      span: r.span === "wide" ? "wide" : "normal",
      tags: Array.isArray(r.tags) ? r.tags : [],
      visual: r.visual === "agents" || r.visual === "infra" ? r.visual : null,
      isActive: r.is_active,
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export interface ProcessStepItem {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
}

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    id: "default-step-1",
    stepNumber: 1,
    title: "Discovery",
    description:
      "Understand the business requirements and challenges — what you're trying to solve, and for whom, before talking about technology.",
  },
  {
    id: "default-step-2",
    stepNumber: 2,
    title: "Planning & Architecture",
    description:
      "Define the scope, technical approach, and implementation roadmap — agreed with you before any development begins.",
  },
  {
    id: "default-step-3",
    stepNumber: 3,
    title: "Development",
    description:
      "Build, integrate, and test the solution — with progress you can review along the way.",
  },
  {
    id: "default-step-4",
    stepNumber: 4,
    title: "Delivery & Improvement",
    description:
      "Deploy, gather feedback, and provide agreed support — so the solution keeps improving after launch.",
  },
];


export interface CaseStudyItem {
  id: string;
  title: string;
  tags: string[];
  problem: string;
  architecture: string;
  outcome: string;
  metric: string;
  metricLabel: string;
  /** GitHub repo or live demo URL when one genuinely exists; otherwise null. */
  projectUrl: string | null;
}

/**
 * Internal builds for "What We're Building". Each `metric` field carries a
 * status label (Internal Project / Prototype / Experiment / Concept) shown
 * on the card — deliberately not a performance metric.
 */
export const DEFAULT_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "default-build-1",
    title: "Kesarin Tech Website & Admin Dashboard",
    tags: ["Next.js", "Supabase", "TypeScript"],
    problem:
      "A new technology company needs a credible online presence and a simple way to receive and manage project inquiries.",
    architecture:
      "This website, with a Supabase-backed admin dashboard for managing content and a private inbox for project inquiries — designed and built in-house.",
    outcome:
      "A working example of the quality of engineering we bring to client projects: fast, accessible, and easy to maintain. This is the site you're browsing — try the assistant and the project inquiry form.",
    metric: "Internal Project",
    metricLabel: "",
    projectUrl: "https://github.com/bhupeshkd/kesarin-tech",
  },
  {
    id: "default-build-2",
    title: "AI-Powered Business Assistant",
    tags: ["LLM Workflows", "Conversational AI"],
    problem:
      "Small teams spend hours answering the same questions from customers and visitors, and important enquiries can be missed.",
    architecture:
      "A conversational assistant prototype that answers common questions from approved information and guides visitors to a project inquiry when a human conversation is needed. You can try the assistant on this page.",
    outcome:
      "An exploration of how AI assistants can handle routine questions responsibly, while keeping humans in control where it matters.",
    metric: "Prototype",
    metricLabel: "",
    projectUrl: null,
  },
  {
    id: "default-build-3",
    title: "Workflow Automation Experiments",
    tags: ["Python", "APIs", "Webhooks"],
    problem:
      "Repetitive follow-ups, status updates and data entry across disconnected tools quietly consume teams' time.",
    architecture:
      "Small internal experiments connecting tools with APIs and webhooks — capturing information, routing it to the right place, and notifying people automatically.",
    outcome: "Practical experiments in removing manual busywork, done step by step with human oversight.",
    metric: "Experiment",
    metricLabel: "",
    projectUrl: null,
  },
];

/**
 * A stored case-study row is only public-safe when its `metric` is an
 * honest status label and none of its copy carries the retired brand or
 * unverified numeric claims (the old design's "70% reduction", "148 tests
 * passed", "p95 87ms" style metrics). Anything else is legacy demo content.
 */
const STATUS_LABEL_RE = /^(internal project|prototype|experiment|concept|in development)$/i;

function isTrustedCaseRow(r: CaseStudyRow): boolean {
  const metric = (r.metric ?? "").trim();
  if (!STATUS_LABEL_RE.test(metric)) return false;
  const copy = [r.title, r.problem, r.architecture, r.outcome, r.metric_label]
    .map((s) => s ?? "")
    .join(" ");
  return !isStalePublicString(copy);
}

/** Published internal builds (case_studies table) only. Falls back to defaults. */
export async function getCaseStudies(): Promise<CaseStudyItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_CASE_STUDIES;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("case_studies")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_CASE_STUDIES;
    const rows = (data as CaseStudyRow[]).filter(isTrustedCaseRow);
    // If every stored row is legacy demo content, show the verified
    // internal builds instead of an empty/misleading section.
    if (rows.length === 0) return DEFAULT_CASE_STUDIES;
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      tags: Array.isArray(r.tags) ? r.tags : [],
      problem: r.problem,
      architecture: r.architecture,
      outcome: r.outcome,
      metric: r.metric ?? "",
      metricLabel: r.metric_label ?? "",
      projectUrl: r.project_url ?? null,
    }));
  } catch {
    return DEFAULT_CASE_STUDIES;
  }
}
/**
 * The canonical four-stage process (Discovery → Planning & Architecture →
 * Development → Delivery & Improvement). The whole site — process section,
 * FAQ, assistant — describes this same process, so a stored set that doesn't
 * match it (the old five-step set, or the earlier Discover → Strategize →
 * Build → Deliver & Improve naming) is treated as legacy and the verified
 * defaults render instead, until `supabase/update-brand-positioning.sql`
 * rewrites the rows.
 */
const CANONICAL_STEPS: ReadonlyArray<readonly [string, string]> = [
  ["discovery", "understand the business requirements and challenges"],
  ["planning & architecture", "define the scope, technical approach, and implementation roadmap"],
  ["development", "build, integrate, and test the solution"],
  ["delivery & improvement", "deploy, gather feedback, and provide agreed support"],
];

function isCanonicalProcess(rows: ProcessStepRow[]): boolean {
  if (rows.length !== CANONICAL_STEPS.length) return false;
  return rows.every((r, i) => {
    const [title, descriptionStart] = CANONICAL_STEPS[i];
    return (
      (r.title ?? "").trim().toLowerCase() === title &&
      (r.description ?? "").trim().toLowerCase().startsWith(descriptionStart)
    );
  });
}

/**
 * Delivery timeline steps, ordered. Falls back to defaults — and also falls
 * back when the stored set isn't the canonical four-step process, so the
 * site never contradicts itself.
 */
export async function getProcessSteps(): Promise<ProcessStepItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_PROCESS_STEPS;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("process_steps")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_PROCESS_STEPS;
    const rows = data as ProcessStepRow[];
    if (!isCanonicalProcess(rows)) return DEFAULT_PROCESS_STEPS;
    return rows.map((r) => ({
      id: r.id,
      stepNumber: r.step_number,
      title: r.title,
      description: r.description,
    }));
  } catch {
    return DEFAULT_PROCESS_STEPS;
  }
}

export interface TechStackItem {
  id: string;
  name: string;
  /** One of TECH_GROUPS (or an admin-defined group). */
  category: string;
  /** Optional short role from /admin (e.g. "High-speed APIs"), shown as a tooltip. */
  role?: string;
}

/** The five public stack groups, in display order. */
export const TECH_GROUPS = [
  "AI & Automation",
  "Software Development",
  "Backend & APIs",
  "Database & Infrastructure",
  "Integrations",
] as const;

export const DEFAULT_TECH_STACK: TechStackItem[] = [
  { id: "default-tech-1", name: "LLM Applications", category: "AI & Automation" },
  { id: "default-tech-2", name: "AI Agents", category: "AI & Automation" },
  { id: "default-tech-3", name: "Workflow Automation", category: "AI & Automation" },
  { id: "default-tech-4", name: "Claude Code", category: "AI & Automation" },
  { id: "default-tech-5", name: "OpenAI APIs", category: "AI & Automation" },
  { id: "default-tech-6", name: "AI Chatbots", category: "AI & Automation" },
  { id: "default-tech-7", name: "React", category: "Software Development" },
  { id: "default-tech-8", name: "Next.js", category: "Software Development" },
  { id: "default-tech-9", name: "TypeScript", category: "Software Development" },
  { id: "default-tech-10", name: "JavaScript", category: "Software Development" },
  { id: "default-tech-11", name: "Tailwind CSS", category: "Software Development" },
  { id: "default-tech-12", name: "HTML & CSS", category: "Software Development" },
  { id: "default-tech-13", name: "Flutter", category: "Software Development" },
  { id: "default-tech-14", name: "Python", category: "Backend & APIs" },
  { id: "default-tech-15", name: "Django", category: "Backend & APIs" },
  { id: "default-tech-16", name: "FastAPI", category: "Backend & APIs" },
  { id: "default-tech-17", name: "Flask", category: "Backend & APIs" },
  { id: "default-tech-18", name: "Node.js", category: "Backend & APIs" },
  { id: "default-tech-19", name: "Express.js", category: "Backend & APIs" },
  { id: "default-tech-20", name: "REST APIs", category: "Backend & APIs" },
  { id: "default-tech-21", name: "GraphQL", category: "Backend & APIs" },
  { id: "default-tech-22", name: "PostgreSQL", category: "Database & Infrastructure" },
  { id: "default-tech-23", name: "MySQL", category: "Database & Infrastructure" },
  { id: "default-tech-24", name: "SQLite", category: "Database & Infrastructure" },
  { id: "default-tech-25", name: "Supabase", category: "Database & Infrastructure" },
  { id: "default-tech-26", name: "Firebase", category: "Database & Infrastructure" },
  { id: "default-tech-27", name: "Redis", category: "Database & Infrastructure" },
  { id: "default-tech-28", name: "Docker", category: "Database & Infrastructure" },
  { id: "default-tech-29", name: "Vercel", category: "Database & Infrastructure" },
  { id: "default-tech-30", name: "API Integrations", category: "Integrations" },
  { id: "default-tech-31", name: "Webhooks", category: "Integrations" },
  { id: "default-tech-32", name: "WhatsApp Business API", category: "Integrations" },
  { id: "default-tech-33", name: "Razorpay", category: "Integrations" },
  { id: "default-tech-34", name: "Stripe", category: "Integrations" },
];

/** Older category names (and admin free-text variants) mapped onto the five groups. */
const LEGACY_TECH_CATEGORIES: Record<string, string> = {
  frontend: "Software Development",
  backend: "Backend & APIs",
  database: "Database & Infrastructure",
  "automation & ai": "AI & Automation",
};

/** Well-known tools, so rows whose category is a free-text role still land in the right group. */
const TECH_BY_NAME: Array<[RegExp, string]> = [
  [/integration|webhook|gohighlevel|hubspot|zoho|razorpay|stripe|whatsapp|zapier|make\.com/i, "Integrations"],
  [/openai|claude|llm|langchain|agent|n8n|automation|\bai\b/i, "AI & Automation"],
  [/next\.?js|react|typescript|javascript|tailwind|html|css|flutter/i, "Software Development"],
  [/fastapi|django|flask|node|express|rest|graphql|python/i, "Backend & APIs"],
  [/postgres|mysql|sqlite|supabase|mongo|redis|docker|vercel|aws|azure|gcp|firebase|linux/i, "Database & Infrastructure"],
];

/** Free-text roles ("Edge hosting", "Web frontends") mapped by keyword. */
const TECH_BY_ROLE: Array<[RegExp, string]> = [
  [/crm|integration|webhook|payment|messag/i, "Integrations"],
  [/agent|\bai\b|llm|automation|reasoning|model/i, "AI & Automation"],
  [/api|backend|server/i, "Backend & APIs"],
  [/data|database|deploy|hosting|infra|cloud|realtime|auth|storage/i, "Database & Infrastructure"],
  [/front|web|ui|type|code|app/i, "Software Development"],
];

const GROUP_SET = new Set<string>(TECH_GROUPS.map((g) => g.toLowerCase()));

function techGroup(name: string, category: string | null): string {
  const raw = (category ?? "").trim();
  const lower = raw.toLowerCase();
  // Integration tooling used to sit under AI & Automation; it has its own group now.
  if (/integration|webhook/i.test(name) && lower !== "integrations") return "Integrations";
  // An explicit group chosen in /admin wins.
  if (GROUP_SET.has(lower)) return TECH_GROUPS.find((g) => g.toLowerCase() === lower)!;
  if (LEGACY_TECH_CATEGORIES[lower]) return LEGACY_TECH_CATEGORIES[lower];
  for (const [re, group] of TECH_BY_NAME) if (re.test(name)) return group;
  for (const [re, group] of TECH_BY_ROLE) if (re.test(raw)) return group;
  return raw || "Software Development";
}

/** Visible tech-stack badges, ordered. Falls back to defaults. */
export async function getTechStack(): Promise<TechStackItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_TECH_STACK;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("tech_stack")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_TECH_STACK;
    // Drop any stale rows (retired brand / unverified claims in the label).
    const rows = (data as TechStackRow[]).filter(
      (r) => !isStalePublicString(r.name) && !isStalePublicString(r.category),
    );
    if (rows.length === 0) return DEFAULT_TECH_STACK;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: techGroup(r.name, r.category),
      // Keep a free-text role ("Edge hosting") as extra detail; group names aren't roles
      role: r.category && !GROUP_SET.has(r.category.trim().toLowerCase()) ? r.category.trim() : undefined,
    }));
  } catch {
    return DEFAULT_TECH_STACK;
  }
}

