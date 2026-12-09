"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/lib/supabase/types";

/**
 * Admin Server Actions.
 *
 * Security: every action re-checks the Supabase session server-side (the
 * Proxy is only the first gate — actions are public POST endpoints by URL).
 * RLS provides defense-in-depth: even a hijacked action call cannot write
 * without a valid admin JWT.
 *
 * Cache: every successful mutation calls revalidatePath("/") so the public
 * homepage reflects edits immediately, plus revalidatePath for the admin
 * section being edited. Guard failures return `{ error }` instead of
 * throwing, so forms never crash.
 */

export interface ActionResult {
  ok?: boolean;
  error?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "proposal", "closed"];

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function revalidateAll(): void {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

/** Trim + cap a form field to maxLength characters (empty → null). */
function field(formData: FormData, name: string, max = 2000): string | null {
  const v = String(formData.get(name) ?? "").trim().slice(0, max);
  return v.length > 0 ? v : null;
}

/** Split a comma/newline list ("Next.js, Supabase, AI") into trimmed tags. */
function parseTags(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .slice(0, 12);
}

function intField(formData: FormData, name: string, fallback = 0): number {
  const n = Number.parseInt(String(formData.get(name) ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
}

/** Parse an ordered id list ("id1,id2,id3") submitted by reorder controls. */
function parseIdList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/** Sign the admin out and return to the login page. */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Hero & Brand Settings (site_settings singleton)
// ---------------------------------------------------------------------------

export async function saveSettings(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };

  const email = String(formData.get("contact_email") ?? "").trim();
  if (email && !EMAIL_RE.test(email)) {
    return { error: "Contact email must be a valid email address." };
  }

  const rotateRaw = Number.parseFloat(String(formData.get("auto_rotate_speed") ?? ""));
  const autoRotateSpeed = Number.isFinite(rotateRaw)
    ? Math.min(5, Math.max(0, rotateRaw))
    : 0.65;

  const whatsapp = String(formData.get("whatsapp_number") ?? "").replace(/[^\d]/g, "");

  const payload = {
    id: 1,
    hero_badge: field(formData, "hero_badge", 120),
    headline: field(formData, "headline", 300),
    headline_accent: field(formData, "headline_accent", 120),
    subheadline: field(formData, "subheadline", 600),
    primary_cta_label: field(formData, "primary_cta_label", 80),
    primary_cta_href: field(formData, "primary_cta_href", 200),
    secondary_cta_label: field(formData, "secondary_cta_label", 80),
    secondary_cta_href: field(formData, "secondary_cta_href", 200),
    contact_email: email || null,
    whatsapp_number: whatsapp || null,
    location: field(formData, "location", 200),
    footer_copyright: field(formData, "footer_copyright", 300),
    auto_rotate_speed: autoRotateSpeed,
    show_hud_badges: formData.get("show_hud_badges") === "on",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });
  if (error) return { error: `Could not save settings: ${error.message}` };

  revalidateAll();
  return { ok: true, message: "Hero & brand settings saved. The live site is updated." };
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

const SERVICE_ICONS = [
  "bot", "code", "globe", "database", "cloud", "layers",
  "sparkles", "cpu", "workflow", "smartphone", "chart", "shield",
  "layout-dashboard", "shopping-cart",
] as const;

function servicePayload(formData: FormData) {
  const iconRaw = String(formData.get("icon") ?? "layers").toLowerCase();
  return {
    title: String(formData.get("title") ?? "").trim().slice(0, 160),
    description: String(formData.get("description") ?? "").trim().slice(0, 1000),
    span: String(formData.get("span") ?? "normal") === "wide" ? "wide" : "normal",
    icon: SERVICE_ICONS.includes(iconRaw as (typeof SERVICE_ICONS)[number]) ? iconRaw : "layers",
    tags: parseTags(String(formData.get("tags") ?? "")),
    visual: String(formData.get("visual") ?? "") || null,
    sort_order: intField(formData, "sort_order", 0),
    is_active: formData.get("is_active") === "on",
  };
}

export async function createService(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const payload = servicePayload(formData);
  if (!payload.title) return { error: "Service title is required." };
  const { error } = await supabase.from("services").insert(payload);
  if (error) return { error: `Could not create service: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Service added." };
}

export async function updateService(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing service id." };
  const payload = servicePayload(formData);
  if (!payload.title) return { error: "Service title is required." };
  const { error } = await supabase.from("services").update(payload).eq("id", id);
  if (error) return { error: `Could not update service: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Service saved." };
}

export async function deleteService(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("services").delete().eq("id", id);
    revalidateAll();
  }
}

export async function reorderServices(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const ids = parseIdList(String(formData.get("ids") ?? ""));
  if (ids.length === 0) return;
  await supabase.from("services").upsert(
    ids.map((id, i) => ({ id, sort_order: i + 1 })),
    { onConflict: "id" },
  );
  revalidateAll();
}

export async function toggleService(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  const next = String(formData.get("is_active") ?? "") === "true";
  if (!id) return;
  await supabase.from("services").update({ is_active: next }).eq("id", id);
  revalidateAll();
}

// ---------------------------------------------------------------------------
// Process steps
// ---------------------------------------------------------------------------

function processPayload(formData: FormData) {
  const fallbackStep = intField(formData, "sort_order", 1);
  return {
    step_number: intField(formData, "step_number", fallbackStep),
    title: String(formData.get("title") ?? "").trim().slice(0, 160),
    description: String(formData.get("description") ?? "").trim().slice(0, 1000),
    sort_order: intField(formData, "sort_order", 0),
  };
}

export async function createProcessStep(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const payload = processPayload(formData);
  if (!payload.title) return { error: "Step title is required." };
  const { error } = await supabase.from("process_steps").insert(payload);
  if (error) return { error: `Could not add step: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Process step added." };
}

export async function updateProcessStep(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing step id." };
  const payload = processPayload(formData);
  if (!payload.title) return { error: "Step title is required." };
  const { error } = await supabase.from("process_steps").update(payload).eq("id", id);
  if (error) return { error: `Could not save step: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Process step saved." };
}

export async function deleteProcessStep(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("process_steps").delete().eq("id", id);
    revalidateAll();
  }
}

export async function reorderProcessSteps(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const ids = parseIdList(String(formData.get("ids") ?? ""));
  if (ids.length === 0) return;
  await supabase.from("process_steps").upsert(
    ids.map((id, i) => ({ id, sort_order: i + 1, step_number: i + 1 })),
    { onConflict: "id" },
  );
  revalidateAll();
}

// ---------------------------------------------------------------------------
// Case studies
// ---------------------------------------------------------------------------

/** Optional project link: only http(s) URLs are stored publicly. */
function projectUrl(formData: FormData): string | null {
  const raw = String(formData.get("project_url") ?? "").trim().slice(0, 500);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function caseStudyPayload(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim().slice(0, 200),
    tags: parseTags(String(formData.get("tags") ?? "")),
    problem: String(formData.get("problem") ?? "").trim().slice(0, 1500),
    architecture: String(formData.get("architecture") ?? "").trim().slice(0, 1500),
    outcome: String(formData.get("outcome") ?? "").trim().slice(0, 1500),
    metric: String(formData.get("metric") ?? "").trim().slice(0, 40),
    metric_label: String(formData.get("metric_label") ?? "").trim().slice(0, 80),
    project_url: projectUrl(formData),
    sort_order: intField(formData, "sort_order", 0),
    is_published: formData.get("is_published") === "on",
  };
}

export async function createCaseStudy(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const payload = caseStudyPayload(formData);
  if (!payload.title) return { error: "Case study title is required." };
  const { error } = await supabase.from("case_studies").insert(payload);
  if (error) return { error: `Could not create case study: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Case study added." };
}

export async function updateCaseStudy(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing case study id." };
  const payload = caseStudyPayload(formData);
  if (!payload.title) return { error: "Case study title is required." };
  const { error } = await supabase.from("case_studies").update(payload).eq("id", id);
  if (error) return { error: `Could not save case study: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Case study saved." };
}

export async function deleteCaseStudy(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("case_studies").delete().eq("id", id);
    revalidateAll();
  }
}

export async function toggleCaseStudy(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  const next = String(formData.get("is_published") ?? "") === "true";
  if (!id) return;
  await supabase.from("case_studies").update({ is_published: next }).eq("id", id);
  revalidateAll();
}

// ---------------------------------------------------------------------------
// Tech stack
// ---------------------------------------------------------------------------

export async function createTechItem(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!user) return { error: "Your session expired. Please sign in again." };
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  if (!name) return { error: "Technology name is required." };
  const { error } = await supabase.from("tech_stack").insert({
    name,
    category: String(formData.get("category") ?? "").trim().slice(0, 120),
    sort_order: intField(formData, "sort_order", 0),
    is_visible: formData.get("is_visible") === "on",
  });
  if (error) return { error: `Could not add technology: ${error.message}` };
  revalidateAll();
  return { ok: true, message: "Technology added." };
}

export async function deleteTechItem(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("tech_stack").delete().eq("id", id);
    revalidateAll();
  }
}

export async function toggleTechItem(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  const next = String(formData.get("is_visible") ?? "") === "true";
  if (!id) return;
  await supabase.from("tech_stack").update({ is_visible: next }).eq("id", id);
  revalidateAll();
}

// ---------------------------------------------------------------------------
// Leads inbox
// ---------------------------------------------------------------------------

export async function updateLeadStatus(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  if (!id || !LEAD_STATUSES.includes(status)) return;
  await supabase.from("leads").update({ status }).eq("id", id);
  revalidateAll();
}

export async function deleteLead(formData: FormData): Promise<void> {
  const { supabase, user } = await requireAdmin();
  if (!user) redirect("/admin/login");
  const id = String(formData.get("id") ?? "");
  if (id) {
    await supabase.from("leads").delete().eq("id", id);
    revalidateAll();
  }
}


