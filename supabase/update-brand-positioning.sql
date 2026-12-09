-- ============================================================================
-- Kesarin Tech — Brand positioning update (run ONCE)
-- Supabase Dashboard → SQL Editor → New query → paste this file → Run
--
--   * Rewrites hero/brand strings in site_settings for the engineering-first
--     positioning (company-focused, no founder emphasis): badge, headline,
--     subheadline, and both hero CTAs. Email is preserved when deliberately
--     set; the old-brand Gmail / empty values fall back to the company email.
--   * Updates the four service descriptions and capability tags.
--   * Replaces the old five-step process with the canonical four-step
--     process (Discover → Strategize → Build → Deliver & Improve).
--   * Refreshes internal-project outcome copy.
--
-- NOTE: the site code already falls back to these exact values when it sees
-- superseded copy in the database, so the live site is correct even before
-- this runs. Running it rewrites the rows so /admin shows the new copy.
--
-- WARNING: process_steps is replaced wholesale (old Testing / Launch &
-- Support rows are deleted). AFTER running: trigger a fresh deploy (Vercel
-- redeploy or push) — the admin dashboard revalidates the homepage.
-- ============================================================================

begin;

-- 1. Hero & brand settings ---------------------------------------------------
update public.site_settings
set hero_badge          = 'SOFTWARE DEVELOPMENT · AI · AUTOMATION',
    headline            = 'Engineering Tomorrow. Building Today.',
    headline_accent     = 'Building Today',
    subheadline         = 'We build intelligent software, AI-powered solutions, and automation systems that help businesses operate smarter, move faster, and grow confidently.',
    primary_cta_label   = 'Let''s Build Something',
    primary_cta_href    = '#contact',
    secondary_cta_label = 'Explore Our Work',
    secondary_cta_href  = '#work',
    contact_email       = case
      when contact_email is null or btrim(contact_email) = '' then 'hello@kesarintech.com'
      when contact_email ~* 'bhuv-?tek' then 'hello@kesarintech.com'
      else contact_email
    end
where id = 1;

-- 2. Services — descriptions & tags -----------------------------------------
update public.services
set description = 'Build intelligent workflows, AI-powered assistants, and automated processes that take repetitive work off your team.',
    tags        = array['AI Assistants','LLM-Powered Features','Workflow Automation','Business Process Automation']
where title = 'AI & Workflow Automation';

update public.services
set description = 'Develop scalable, maintainable software tailored to your specific business requirements and workflows.'
where title = 'Custom Software Development';

update public.services
set description = 'Create modern, responsive, user-friendly web applications and digital platforms with clean interfaces.',
    tags        = array['Business Websites','Modern Web Applications','Responsive Interfaces','CMS & Easy Updates']
where title = 'Web Applications';

update public.services
set description = 'Connect your tools, APIs, CRMs, and business platforms to create efficient, connected systems.',
    tags        = array['CRM Integrations','API Integrations','Databases','Third-Party Services']
where title = 'Business Integrations';

-- 3. Process — canonical four steps -----------------------------------------
delete from public.process_steps;

insert into public.process_steps (step_number, title, description, sort_order) values
  (1, 'Discover',
   'Understand the business, requirements, and challenges — what you''re trying to solve, and for whom, before talking about technology.', 1),
  (2, 'Strategize',
   'Define the right technical approach and solution architecture — scope, a sensible first version, and a roadmap before any development begins.', 2),
  (3, 'Build',
   'Develop, integrate, and test the solution — with progress you can review along the way.', 3),
  (4, 'Deliver & Improve',
   'Deploy the solution, gather feedback, and continuously improve it — with agreed post-launch assistance.', 4);

-- 4. Internal projects — refreshed outcome copy ------------------------------
update public.case_studies
set outcome = 'A working example of the quality of engineering we bring to client projects: fast, accessible, and easy to maintain. This is the site you''re browsing — try the assistant and the project inquiry form.'
where title = 'Kesarin Tech Website & Admin Dashboard';

commit;
