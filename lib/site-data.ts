
import { createAnonClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { HERO_COPY, SITE as CONTENT_SITE } from "@/lib/content";
import { SITE as SITE_CONST } from "@/lib/site";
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
  headline:
    "Engineering Intelligent Software & AI Automations That Scale Your Business.",
  headlineAccent: "AI Automations",
  subheadline: HERO_COPY.subheadline,
  primaryCtaLabel: "Start Your Project",
  primaryCtaHref: "#contact",
  secondaryCtaLabel: "Explore Solutions",
  secondaryCtaHref: "#services",
  contactEmail: CONTENT_SITE.email,
  whatsappNumber: SITE_CONST.whatsappNumber,
  location: CONTENT_SITE.location,
  footerCopyright: "© 2026 BhuvTek Technologies. All rights reserved.",
  autoRotateSpeed: 0.65,
  showHudBadges: true,
};

function pick(value: string | null | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  return v.length > 0 ? v : fallback;
}

function rowToSettings(row: SiteSettingsRow | null): SiteSettings {
  if (!row) return DEFAULT_SETTINGS;
  return {
    heroBadge: pick(row.hero_badge, DEFAULT_SETTINGS.heroBadge),
    headline: pick(row.headline, DEFAULT_SETTINGS.headline),
    headlineAccent: pick(row.headline_accent, DEFAULT_SETTINGS.headlineAccent),
    subheadline: pick(row.subheadline, DEFAULT_SETTINGS.subheadline),
    primaryCtaLabel: pick(row.primary_cta_label, DEFAULT_SETTINGS.primaryCtaLabel),
    primaryCtaHref: pick(row.primary_cta_href, DEFAULT_SETTINGS.primaryCtaHref),
    secondaryCtaLabel: pick(row.secondary_cta_label, DEFAULT_SETTINGS.secondaryCtaLabel),
    secondaryCtaHref: pick(row.secondary_cta_href, DEFAULT_SETTINGS.secondaryCtaHref),
    contactEmail: pick(row.contact_email, DEFAULT_SETTINGS.contactEmail),
    whatsappNumber:
      (row.whatsapp_number ?? "").replace(/[^\d]/g, "") ||
      DEFAULT_SETTINGS.whatsappNumber,
    location: pick(row.location, DEFAULT_SETTINGS.location),
    footerCopyright: pick(row.footer_copyright, DEFAULT_SETTINGS.footerCopyright),
    autoRotateSpeed:
      typeof row.auto_rotate_speed === "number" &&
      Number.isFinite(row.auto_rotate_speed)
        ? row.auto_rotate_speed
        : DEFAULT_SETTINGS.autoRotateSpeed,
    showHudBadges: row.show_hud_badges ?? DEFAULT_SETTINGS.showHudBadges,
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
    id: "default-ai-agents",
    title: "AI Agents & Workflow Automation",
    description:
      "Custom LLM conversational agents, voice bots, GoHighLevel & CRM automation journeys, and automated lead-qualification pipelines that operate 24/7.",
    icon: "bot",
    span: "wide",
    tags: ["LLM Agents", "Voice Bots", "GoHighLevel", "Lead Qualification"],
    visual: "agents",
    isActive: true,
  },
  {
    id: "default-fullstack",
    title: "Full-Stack Web & SaaS Engineering",
    description:
      "Scalable web applications, client portals, real-time dashboards, and REST/WebSocket APIs engineered with Next.js, Python, FastAPI, and Django.",
    icon: "code",
    span: "normal",
    tags: ["Next.js", "FastAPI", "Django"],
    visual: null,
    isActive: true,
  },
  {
    id: "default-websites",
    title: "High-Converting Business Websites",
    description:
      "Fast, SEO-optimized B2B platforms, digital product showrooms, and custom sales funnels designed for clarity and conversion.",
    icon: "globe",
    span: "normal",
    tags: ["SEO", "Showrooms", "Funnels"],
    visual: null,
    isActive: true,
  },
  {
    id: "default-cloud",
    title: "Cloud, Databases & System Integrations",
    description:
      "Resilient relational database architecture (Supabase, PostgreSQL, MySQL), webhook orchestration, and seamless third-party API integrations.",
    icon: "database",
    span: "wide",
    tags: ["Supabase", "PostgreSQL", "MySQL", "Webhooks"],
    visual: "infra",
    isActive: true,
  },
];

/** Active services, ordered for the bento grid. Falls back to defaults. */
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
    return (data as ServiceRow[]).map((r) => ({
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
    title: "Discover & Audit",
    description:
      "Map operational bottlenecks, define technical scope, and identify high-ROI automation opportunities.",
  },
  {
    id: "default-step-2",
    stepNumber: 2,
    title: "System Architecture",
    description:
      "Design clean UI wireframes, database schemas, and integration blueprints before writing production code.",
  },
  {
    id: "default-step-3",
    stepNumber: 3,
    title: "Agile Build & AI Training",
    description:
      "Develop full-stack modules and train custom AI workflows with rigorous testing and transparent milestone demos.",
  },
  {
    id: "default-step-4",
    stepNumber: 4,
    title: "Deploy & Scale",
    description:
      "Launch on high-speed cloud infrastructure with analytics, documentation, and ongoing optimization.",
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
}

export const DEFAULT_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "default-case-1",
    title: "AI Consultation & CRM Tracker",
    tags: ["Next.js", "Supabase", "AI Coach"],
    problem:
      "Clinics, coaches, and consultancies often juggle intake forms, status updates, and follow-ups across spreadsheets and inboxes, so leads slip through.",
    architecture:
      "Automated patient/client intake, a real-time status tracking dashboard, and webhook-driven CRM follow-ups on Next.js and Supabase.",
    outcome: "Designed to automate most repetitive admin work, with a 70% reduction in manual admin time as the target, while every client journey stays tracked in real time.",
    metric: "-70%",
    metricLabel: "admin-time reduction goal",
  },
  {
    id: "default-case-2",
    title: "B2B Wholesale & Digital Showroom Platform",
    tags: ["Full-Stack Web", "Lead Qualification Bot"],
    problem:
      "Wholesale inquiries that arrive outside business hours often go cold before a sales rep can reply.",
    architecture:
      "Interactive catalog storefront paired with an automated inquiry-routing bot that captures and qualifies wholesale buyers.",
    outcome: "Every buyer inquiry captured and qualified 24/7, then routed instantly to the right sales owner.",
    metric: "24/7",
    metricLabel: "buyer qualification",
  },
  {
    id: "default-case-3",
    title: "Multi-Agent Operations Dashboard",
    tags: ["Python", "FastAPI", "LLM Workflows"],
    problem:
      "Growing teams end up with lead scoring, notifications, and reporting spread across disconnected tools with no single view.",
    architecture:
      "Centralized control panel orchestrating automated lead scoring, email/WhatsApp notifications, and real-time analytics.",
    outcome: "One live command center for scoring, outreach, and analytics, with no manual coordination overhead.",
    metric: "1",
    metricLabel: "unified control panel",
  },
];

/** Published solution blueprints (case_studies table) only. Falls back to defaults. */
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
    return (data as CaseStudyRow[]).map((r) => ({
      id: r.id,
      title: r.title,
      tags: Array.isArray(r.tags) ? r.tags : [],
      problem: r.problem,
      architecture: r.architecture,
      outcome: r.outcome,
      metric: r.metric ?? "",
      metricLabel: r.metric_label ?? "",
    }));
  } catch {
    return DEFAULT_CASE_STUDIES;
  }
}
/** Delivery timeline steps, ordered. Falls back to defaults. */
export async function getProcessSteps(): Promise<ProcessStepItem[]> {
  if (!isSupabaseConfigured()) return DEFAULT_PROCESS_STEPS;
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("process_steps")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_PROCESS_STEPS;
    return (data as ProcessStepRow[]).map((r) => ({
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
  category: string;
}

export const DEFAULT_TECH_STACK: TechStackItem[] = [
  { id: "default-tech-1", name: "Python", category: "Automation & AI" },
  { id: "default-tech-2", name: "Next.js", category: "Web frontends" },
  { id: "default-tech-3", name: "TypeScript", category: "Type-safe code" },
  { id: "default-tech-4", name: "FastAPI", category: "High-speed APIs" },
  { id: "default-tech-5", name: "Django", category: "Robust backends" },
  { id: "default-tech-6", name: "Supabase", category: "Auth & realtime" },
  { id: "default-tech-7", name: "PostgreSQL", category: "Relational data" },
  { id: "default-tech-8", name: "OpenAI / LLMs", category: "Agents & reasoning" },
  { id: "default-tech-9", name: "GoHighLevel", category: "CRM automation" },
  { id: "default-tech-10", name: "Docker", category: "Containerized deploys" },
  { id: "default-tech-11", name: "Vercel", category: "Edge hosting" },
];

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
    return (data as TechStackRow[]).map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category ?? "",
    }));
  } catch {
    return DEFAULT_TECH_STACK;
  }
}

