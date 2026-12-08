/** Canonical public URL. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://kesarintech.com). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://kesarintech.com").replace(/\/$/, "");
