"use client";

import { useActionState } from "react";
import { saveSettings, type ActionResult } from "@/lib/admin/actions";
import type { SiteSettings } from "@/lib/site-data";
import {
  AdminCard,
  AdminField,
  CheckboxRow,
  FormNotice,
  SubmitButton,
  adminInputClasses,
} from "@/components/admin/ui";

const initialState: ActionResult = {};

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, formAction] = useActionState(saveSettings, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <AdminCard
        title="Hero Copy & CTAs"
        description="The headline accent phrase is highlighted in Tech Orange when it appears inside the headline."
      >
        <div className="space-y-5">
          <FormNotice error={state.error} message={state.message} />
          <AdminField label="Hero Badge" htmlFor="f-hero-badge">
            <input
              id="f-hero-badge"
              name="hero_badge"
              type="text"
              defaultValue={settings.heroBadge}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField
            label="Headline (H1)"
            htmlFor="f-headline"
            hint="Full homepage headline. Example: Engineering Intelligent Software & AI Automations That Scale Your Business."
          >
            <textarea
              id="f-headline"
              name="headline"
              rows={2}
              defaultValue={settings.headline}
              className={`${adminInputClasses} resize-y`}
            />
          </AdminField>
          <AdminField
            label="Headline Accent Phrase"
            htmlFor="f-headline-accent"
            hint="Exact phrase inside the headline to highlight in orange. Currently: AI Automations."
          >
            <input
              id="f-headline-accent"
              name="headline_accent"
              type="text"
              defaultValue={settings.headlineAccent}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField label="Subheadline" htmlFor="f-subheadline">
            <textarea
              id="f-subheadline"
              name="subheadline"
              rows={3}
              defaultValue={settings.subheadline}
              className={`${adminInputClasses} resize-y`}
            />
          </AdminField>
          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField label="Primary CTA Label" htmlFor="f-primary-label">
              <input
                id="f-primary-label"
                name="primary_cta_label"
                type="text"
                defaultValue={settings.primaryCtaLabel}
                className={adminInputClasses}
              />
            </AdminField>
            <AdminField label="Primary CTA Link" htmlFor="f-primary-href" hint="Usually #contact.">
              <input
                id="f-primary-href"
                name="primary_cta_href"
                type="text"
                defaultValue={settings.primaryCtaHref}
                className={adminInputClasses}
              />
            </AdminField>
            <AdminField label="Secondary CTA Label" htmlFor="f-secondary-label">
              <input
                id="f-secondary-label"
                name="secondary_cta_label"
                type="text"
                defaultValue={settings.secondaryCtaLabel}
                className={adminInputClasses}
              />
            </AdminField>
            <AdminField label="Secondary CTA Link" htmlFor="f-secondary-href" hint="Usually #services.">
              <input
                id="f-secondary-href"
                name="secondary_cta_href"
                type="text"
                defaultValue={settings.secondaryCtaHref}
                className={adminInputClasses}
              />
            </AdminField>
          </div>
        </div>
      </AdminCard>

      <AdminCard
        title="Contact & Footer"
        description="Shown in the contact section and footer. The email must be a real inbox you monitor."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AdminField
            label="Contact Email"
            htmlFor="f-contact-email"
            hint="e.g. hello@kesarintech.com or bhupeshh.deww@gmail.com"
          >
            <input
              id="f-contact-email"
              name="contact_email"
              type="email"
              defaultValue={settings.contactEmail}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField
            label="WhatsApp Number"
            htmlFor="f-whatsapp"
            hint="International format, digits only (no +). Leave empty to let visitors pick the chat."
          >
            <input
              id="f-whatsapp"
              name="whatsapp_number"
              type="text"
              inputMode="tel"
              placeholder="919876543210"
              defaultValue={settings.whatsappNumber}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField label="Location" htmlFor="f-location">
            <input
              id="f-location"
              name="location"
              type="text"
              defaultValue={settings.location}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField label="Footer Copyright" htmlFor="f-footer-copyright">
            <input
              id="f-footer-copyright"
              name="footer_copyright"
              type="text"
              defaultValue={settings.footerCopyright}
              className={adminInputClasses}
            />
          </AdminField>
        </div>
      </AdminCard>

      <AdminCard
        title="3D Hero Parameters"
        description="Controls the Three.js neural core in the homepage hero."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AdminField
            label="Auto-Rotate Speed"
            htmlFor="f-rotate-speed"
            hint="0 stops auto-rotation. Default 0.65, range 0–5."
          >
            <input
              id="f-rotate-speed"
              name="auto_rotate_speed"
              type="number"
              step="0.05"
              min="0"
              max="5"
              defaultValue={settings.autoRotateSpeed}
              className={adminInputClasses}
            />
          </AdminField>
          <CheckboxRow
            id="f-hud"
            name="show_hud_badges"
            label="Show HUD badges"
            hint="The “AI Agents: Active” and “Latency: < 120ms” overlays on the 3D hero."
            defaultChecked={settings.showHudBadges}
          />
        </div>
      </AdminCard>

      <SubmitButton label="Save Settings" />
    </form>
  );
}

