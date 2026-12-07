/**
 * Client-safe site helpers (no server-only imports).
 *
 * Kept separate from lib/site-data.ts (which imports next/headers via the
 * Supabase server client) so client components like Contact can import
 * these without pulling server code into the browser bundle.
 */

import { SITE as CONTENT_SITE } from "@/lib/site";

export const FALLBACK_CONTACT_EMAIL = CONTENT_SITE.email;
export const FALLBACK_LOCATION = CONTENT_SITE.location;

/** Build a wa.me link from a digits-only number (empty → chat picker). */
export function whatsappUrl(
  number: string,
  message = "Hi BhuvTek, I'd like to discuss a project.",
): string {
  const text = encodeURIComponent(message);
  const digits = (number ?? "").replace(/[^\d]/g, "");
  return digits
    ? `https://wa.me/${digits}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
