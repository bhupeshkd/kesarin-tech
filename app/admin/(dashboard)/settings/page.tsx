import { createClient } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/site-data";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { SettingsForm } from "./SettingsForm";
import { SectionTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function rowToSettings(row: SiteSettingsRow | null): SiteSettings {
  if (!row) return DEFAULT_SETTINGS;
  const pick = (v: string | null | undefined, fallback: string) =>
    (v ?? "").trim().length > 0 ? (v as string) : fallback;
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
    whatsappNumber: (row.whatsapp_number ?? "").replace(/[^\d]/g, ""),
    location: pick(row.location, DEFAULT_SETTINGS.location),
    footerCopyright: pick(row.footer_copyright, DEFAULT_SETTINGS.footerCopyright),
    autoRotateSpeed:
      typeof row.auto_rotate_speed === "number" ? row.auto_rotate_speed : DEFAULT_SETTINGS.autoRotateSpeed,
    showHudBadges: row.show_hud_badges ?? DEFAULT_SETTINGS.showHudBadges,
  };
}

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  const settings = rowToSettings(data as SiteSettingsRow | null);

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Hero & Brand Settings"
        description="Edit the homepage hero copy, call-to-action buttons, contact details, footer, and the 3D hero behaviour. Saving updates the live site immediately."
      />
      <SettingsForm settings={settings} />
    </div>
  );
}
