-- ============================================================================
-- Kesarin Tech — Website redesign content update (run ONCE)
-- Supabase Dashboard → SQL Editor → New query → paste this file → Run
--
--   * Rewrites hero/brand strings in site_settings (clears old-brand text
--     and the old Gmail if present; keeps a deliberately-set email).
--   * Renames services, replaces process with 5 steps, replaces tech stack
--     with grouped ecosystem entries, replaces case studies with labelled
--     internal projects/prototypes/experiments.
--
-- WARNING: process_steps, tech_stack, case_studies demo content is replaced
-- wholesale. AFTER running: trigger a fresh GitHub Pages deploy (push or
-- Actions → Run workflow) — Pages is a static snapshot.
-- ============================================================================

begin;

-- 1. Hero & brand settings ---------------------------------------------------
update public.site_settings
set hero_badge          = 'EMERGING TECHNOLOGY COMPANY',
    headline            = 'Turning Ideas Into Intelligent Technology.',
    headline_accent     = 'Intelligent Technology',
    subheadline         = 'Kesarin Tech is an emerging technology company building modern software, AI-powered solutions, and intelligent automation to help businesses move forward.',
    primary_cta_label   = 'Explore What We Build',
    primary_cta_href    = '#services',
    secondary_cta_label = 'Start a Conversation',
    secondary_cta_href  = '#contact',
    contact_email       = case
                            when contact_email ilike '%bhuvtek%'
                            then 'hello@kesarintech.com'
                            else contact_email
                          end,
    location            = 'India / Global Remote',
    footer_copyright    = '© 2026 Kesarin Tech. All rights reserved.',
    show_hud_badges     = false,
    updated_at          = now()
where id = 1;

-- 2. Services — rename existing rows ----------------------------------------
update public.services
set title = 'Custom Software Development',
    description = 'Tailored business applications, internal tools and dashboards, backend systems and APIs — designed around how your organisation actually works.',
    icon = 'code', visual = null, span = 'normal',
    tags = array['Business Applications','Custom Dashboards','Backend Systems','API Development']
where title = 'Full-Stack Web & SaaS Engineering';

update public.services
set title = 'AI & Intelligent Automation',
    description = 'AI agents, LLM-powered applications and workflow automation that handle repetitive work and respond to customers reliably, with human oversight where it matters.',
    icon = 'bot', visual = 'agents', span = 'normal',
    tags = array['AI Agents','LLM-Powered Applications','Workflow Automation','Intelligent Processes']
where title = 'AI Agents & Workflow Automation';

update public.services
set title = 'Web Development',
    description = 'Modern business websites and web applications with responsive, accessible interfaces — built for speed, clarity and easy updating.',
    icon = 'globe', visual = null, span = 'normal',
    tags = array['Business Websites','Web Applications','Responsive Interfaces','Website Integrations']
where title = 'High-Converting Business Websites';

update public.services
set title = 'Business Technology Solutions',
    description = 'Practical technology to connect and improve how a business runs — CRM solutions, process automation, third-party integrations and sensible digital transformation.',
    icon = 'database', visual = 'infra', span = 'normal',
    tags = array['CRM Solutions','Process Automation','Third-Party Integrations','Digital Transformation']
where title = 'Cloud, Databases & System Integrations';
-- Insert any missing service rows
insert into public.services (title, description, span, icon, tags, visual, sort_order, is_active)
select * from (values
  ('Custom Software Development',
   'Tailored business applications, internal tools and dashboards, backend systems and APIs — designed around how your organisation actually works.',
   'normal', 'code', array['Business Applications','Custom Dashboards','Backend Systems','API Development'], null, 1, true),
  ('AI & Intelligent Automation',
   'AI agents, LLM-powered applications and workflow automation that handle repetitive work and respond to customers reliably, with human oversight where it matters.',
   'normal', 'bot', array['AI Agents','LLM-Powered Applications','Workflow Automation','Intelligent Processes'], 'agents', 2, true),
  ('Web Development',
   'Modern business websites and web applications with responsive, accessible interfaces — built for speed, clarity and easy updating.',
   'normal', 'globe', array['Business Websites','Web Applications','Responsive Interfaces','Website Integrations'], null, 3, true),
  ('Business Technology Solutions',
   'Practical technology to connect and improve how a business runs — CRM solutions, process automation, third-party integrations and sensible digital transformation.',
   'normal', 'database', array['CRM Solutions','Process Automation','Third-Party Integrations','Digital Transformation'], 'infra', 4, true)
) as v(title, description, span, icon, tags, visual, sort_order, is_active)
where not exists (select 1 from public.services s where s.title = v.title);

update public.services set sort_order = 1, is_active = true where title = 'Custom Software Development';
update public.services set sort_order = 2, is_active = true where title = 'AI & Intelligent Automation';
update public.services set sort_order = 3, is_active = true where title = 'Web Development';
update public.services set sort_order = 4, is_active = true where title = 'Business Technology Solutions';

-- 3. Process — replace with 5-step "How We Work" ----------------------------
delete from public.process_steps;

insert into public.process_steps (step_number, title, description, sort_order) values
  (1, 'Discovery',
   'We learn about your business, your goals and the problem you want to solve — and talk honestly about whether we are the right fit.',
   1),
  (2, 'Planning',
   'We define the scope, choose a suitable architecture and agree a realistic roadmap before any development begins.',
   2),
  (3, 'Development',
   'We build the solution in stages, with progress you can review — focused on clean, maintainable code.',
   3),
  (4, 'Testing',
   'We validate functionality, usability and performance, and fix what testing reveals before launch.',
   4),
  (5, 'Launch & Support',
   'We deploy the solution, hand over documentation, and provide the ongoing support agreed for your project.',
   5);

-- 4. Tech stack — grouped ecosystem -----------------------------------------
delete from public.tech_stack;

insert into public.tech_stack (name, category, sort_order, is_visible) values
  ('React',          'Frontend',       1,  true),
  ('Next.js',        'Frontend',       2,  true),
  ('TypeScript',     'Frontend',       3,  true),
  ('Tailwind CSS',   'Frontend',       4,  true),
  ('Python',         'Backend',        5,  true),
  ('Django',         'Backend',        6,  true),
  ('Node.js',        'Backend',        7,  true),
  ('REST APIs',      'Backend',        8,  true),
  ('PostgreSQL',     'Database',       9,  true),
  ('MySQL',          'Database',       10, true),
  ('SQLite',         'Database',       11, true),
  ('Supabase',       'Database',       12, true),
  ('LLM Applications',    'AI & Automation', 13, true),
  ('AI Agents',           'AI & Automation', 14, true),
  ('Workflow Automation', 'AI & Automation', 15, true),
  ('API Integrations',    'AI & Automation', 16, true);

-- 5. What We're Building — internal projects (metric = status label) -------
delete from public.case_studies;

insert into public.case_studies (title, tags, problem, architecture, outcome, metric, metric_label, sort_order, is_published) values
  ('Kesarin Tech Website & Admin Dashboard',
   array['Next.js','Supabase','TypeScript'],
   'A new technology company needs a credible online presence and a simple way to receive and manage project inquiries.',
   'This website, with a Supabase-backed admin dashboard for managing content and a private inbox for project inquiries — designed and built in-house.',
   'A working example of the quality of engineering we bring to client projects: fast, accessible, and easy to maintain.',
   'Internal Project', '', 1, true),
  ('AI-Powered Business Assistant',
   array['LLM Workflows','Conversational AI'],
   'Small teams spend hours answering the same questions from customers and visitors, and important enquiries can be missed.',
   'A conversational assistant prototype that answers common questions from approved information and guides visitors to a project inquiry when a human conversation is needed. You can try the assistant on this page.',
   'An exploration of how AI assistants can handle routine questions responsibly, while keeping humans in control where it matters.',
   'Prototype', '', 2, true),
  ('Workflow Automation Experiments',
   array['Python','APIs','Webhooks'],
   'Repetitive follow-ups, status updates and data entry across disconnected tools quietly consume teams'' time.',
   'Small internal experiments connecting tools with APIs and webhooks — capturing information, routing it to the right place, and notifying people automatically.',
   'Practical experiments in removing manual busywork, done step by step with human oversight.',
   'Experiment', '', 3, true);

commit;
