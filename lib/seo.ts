/** Canonical public URL. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://kesarintech.com). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.GITHUB_PAGES === "true"
    ? "https://bhupeshkd.github.io/kesarin-tech"
    : "https://kesarintech.com")
).replace(/\/$/, "");
