/** Canonical public URL. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://bhuvtek.com). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://bhuvtek.com").replace(/\/$/, "");
