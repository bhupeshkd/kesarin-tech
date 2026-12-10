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

export type AssistantConversationStatus = "open" | "brief_ready" | "submitted" | "abandoned";

export interface AssistantConversationRow {
  id: string;
  session_id: string;
  lead_id: string | null;
  visitor_name: string | null;
  visitor_phone: string | null;
  visitor_email: string | null;
  company: string | null;
  service_needed: string | null;
  estimated_budget: string | null;
  timeline: string | null;
  preferred_method: string | null;
  best_time: string | null;
  goal_problem: string | null;
  language_mode: string | null;
  language_label: string | null;
  phase: string | null;
  status: AssistantConversationStatus;
  lead_score: "Hot" | "Warm" | "Cold" | null;
  answers: Record<string, string> | null;
  brief_text: string | null;
  requested_direct_contact: boolean;
  started_at: string;
  last_message_at: string;
  updated_at: string;
}

export interface AssistantMessageRow {
  id: string;
  conversation_id: string;
  lead_id: string | null;
  role: "user" | "assistant";
  text: string;
  phase: string | null;
  created_at: string;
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
