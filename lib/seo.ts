/**
 * Canonical public URL. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://kesarintech.com).
 * The production deployment currently lives on Vercel, so the fallback is the
 * Vercel domain — this keeps canonical/OG/sitemap URLs pointing at the host
 * that actually serves the site. Set NEXT_PUBLIC_SITE_URL once a custom
 * domain is connected (in Vercel project env) and everything follows.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.GITHUB_PAGES === "true"
    ? "https://bhupeshkd.github.io/kesarin-tech"
    : "https://kesarin-tech.vercel.app")
).replace(/\/$/, "");
