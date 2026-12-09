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
--     process (Discovery → Planning → Development → Delivery & Support).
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
    headline            = 'Engineering Intelligent Software & AI Solutions.',
    headline_accent     = 'Intelligent Software',
    subheadline         = 'From custom software development to intelligent automation, we build practical digital solutions that simplify operations, solve real problems, and help businesses move forward.',
    primary_cta_label   = 'Discuss Your Project',
    primary_cta_href    = '#contact',
    secondary_cta_label = 'Explore Our Work',
    secondary_cta_href  = '#work',
    contact_email       = case
      when contact_email is null or btrim(contact_email) = '' then 'hello@kesarintech.com'
      when contact_email ~* 'bhuv-?tek' then 'hello@kesarintech.com'
      when contact_email ilike '%kesarintech@gmail.com%' then 'hello@kesarintech.com'
      else contact_email
    end
where id = 1;

-- 2. Services — descriptions & tags -----------------------------------------
update public.services
set description = 'Build intelligent automation systems that eliminate repetitive tasks, connect business tools, and streamline operations.',
    tags        = array['AI Assistants','LLM-Powered Features','Workflow Automation','Business Process Automation']
where title = 'AI & Workflow Automation';

update public.services
set description = 'Develop tailored software solutions designed around specific business requirements and workflows.'
where title = 'Custom Software Development';

update public.services
set description = 'Build modern, responsive, scalable web applications with clean interfaces and reliable backend architecture.',
    tags        = array['Business Websites','Modern Web Applications','Responsive Interfaces','CMS & Easy Updates']
where title = 'Web Applications';

update public.services
set description = 'Connect APIs, CRMs, databases, and third-party applications to create seamless digital workflows.',
    tags        = array['CRM Integrations','API Integrations','Databases','Third-Party Services']
where title = 'Business Integrations';

-- 3. Process — canonical four steps -----------------------------------------
delete from public.process_steps;

insert into public.process_steps (step_number, title, description, sort_order) values
  (1, 'Discovery',
   'Understand the requirements, business goals, and challenges — and talk honestly about whether we''re the right fit.', 1),
  (2, 'Planning',
   'Define the technical approach, scope, and development roadmap before any development begins.', 2),
  (3, 'Development',
   'Build, integrate, and test the solution — with progress you can review along the way.', 3),
  (4, 'Delivery & Support',
   'Deploy the solution and provide agreed post-launch assistance.', 4);

-- 4. Internal projects — refreshed outcome copy ------------------------------
update public.case_studies
set outcome = 'A working example of the quality of engineering we bring to client projects: fast, accessible, and easy to maintain. This is the site you''re browsing — try the assistant and the project inquiry form.'
where title = 'Kesarin Tech Website & Admin Dashboard';

commit;
