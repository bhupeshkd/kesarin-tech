/** Row shapes for the Kesarin Supabase schema (see supabase/schema.sql). */

export type LeadStatus = "new" | "contacted" | "proposal" | "closed";

export interface SiteSettingsRow {
  id: number;
  hero_badge: string | null;
  headline: string | null;
  headline_accent: string | null;
  subheadline: string | null;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  contact_email: string | null;
  whatsapp_number: string | null;
  location: string | null;
  footer_copyright: string | null;
  auto_rotate_speed: number | null;
  show_hud_badges: boolean | null;
  updated_at?: string | null;
}

export interface ServiceRow {
  id: string;
  title: string;
  description: string;
  /** "normal" | "wide" — wide spans 2 columns in the bento grid. */
  span: string | null;
  /** Lucide icon key, e.g. "bot", "code", "globe", "database". */
  icon: string | null;
  tags: string[] | null;
  /** Optional decorative flow visual: "agents" | "infra" | null */
  visual: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ProcessStepRow {
  id: string;
  step_number: number;
  title: string;
  description: string;
  sort_order: number;
}

export interface CaseStudyRow {
  id: string;
  title: string;
  tags: string[] | null;
  problem: string;
  architecture: string;
  outcome: string;
  metric: string | null;
  metric_label: string | null;
  /** Optional public link (GitHub repo or live demo). Null when none exists. */
  project_url: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface TechStackRow {
  id: string;
  name: string;
  category: string | null;
  sort_order: number;
  is_visible: boolean;
}

export interface LeadRow {
  id: string;
  full_name: string;
  work_email: string;
  /** Visitor's phone number from the inquiry form. Null on pre-migration rows. */
  phone: string | null;
  company: string | null;
  service_needed: string | null;
  estimated_budget: string | null;
  project_brief: string | null;
  status: LeadStatus;
  created_at: string;
}
