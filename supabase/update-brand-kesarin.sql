-- ============================================================================
-- Kesarin Tech — brand rename update
-- Run once in: Supabase Dashboard -> SQL Editor -> New query
-- Only rewrites the seeded brand strings in `site_settings` (id = 1); safe to
-- re-run. If you have edited these fields in /admin, note this will overwrite
-- contact_email, subheadline, and footer_copyright with the values below.
-- ============================================================================

update public.site_settings
set
  contact_email = 'hello@kesarintech.com',
  subheadline = 'Kesarin Tech designs custom AI agents, automated CRM pipelines, and high-performance web applications built for speed, reliability, and measurable growth.',
  footer_copyright = '© 2026 Kesarin Tech. All rights reserved.'
where id = 1;
