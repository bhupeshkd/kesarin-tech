-- ============================================================================
-- Add the visitor's phone number to project inquiries (leads)
-- ============================================================================
-- Run this once in the Supabase Dashboard → SQL Editor.
-- It is safe to run even if the column already exists.
--
-- The site's inquiry form already submits `phone` and falls back gracefully
-- (saving the inquiry without it) until this migration has been run.

alter table public.leads add column if not exists phone text;

comment on column public.leads.phone is
  'Phone number provided in the Project Discovery inquiry form.';
