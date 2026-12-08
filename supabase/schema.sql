-- ============================================================================
-- Kesarin Tech — Admin Dashboard schema (Supabase PostgreSQL)
-- Run this entire file once in: Supabase Dashboard → SQL Editor → New query
--
-- AFTER running:
--   1. Authentication → Users → Add user (your admin email + password).
--      Recommended: disable public sign-ups (Authentication → Providers →
--      Email → "Allow new users to sign up" OFF).
--   2. Copy Project Settings → API values into .env.local:
--        NEXT_PUBLIC_SUPABASE_URL=...
--        NEXT_PUBLIC_SUPABASE_ANON_KEY=...
--   3. Sign in at /admin/login.
--
-- Security model:
--   * RLS is enabled on every table. There is no policy-less table.
--   * Public (anon) role: SELECT on published/active content + INSERT leads.
--   * Authenticated role (signed-in admin): full SELECT/INSERT/UPDATE/DELETE.
--   * Leads are never readable by anon — only the admin can see them.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. site_settings — singleton row (id = 1) for hero / brand / contact / 3D
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id                  integer primary key default 1,
  hero_badge          text,
  headline            text,
  headline_accent     text,
  subheadline         text,
  primary_cta_label   text,
  primary_cta_href    text,
  secondary_cta_label text,
  secondary_cta_href  text,
  contact_email       text,
  whatsapp_number     text,          -- digits only, intl format, no "+" e.g. 919876543210
  location            text,
  footer_copyright    text,
  auto_rotate_speed   numeric(4,2) not null default 0.65,
  show_hud_badges     boolean not null default true,
  updated_at          timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. services — bento cards on the public site
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  span        text not null default 'normal'
                check (span in ('normal', 'wide')),
  icon        text not null default 'layers',   -- bot | code | globe | database | cloud | layers | sparkles | cpu | workflow | smartphone | chart | shield
  tags        text[] not null default '{}',
  visual      text check (visual is null or visual in ('agents', 'infra')),
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. process_steps — 4-step delivery timeline
-- ----------------------------------------------------------------------------
create table if not exists public.process_steps (
  id          uuid primary key default gen_random_uuid(),
  step_number integer not null default 1,
  title       text not null,
  description text not null default '',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. case_studies — featured architectures
-- ----------------------------------------------------------------------------
create table if not exists public.case_studies (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  tags            text[] not null default '{}',
  problem         text not null default '',
  architecture    text not null default '',
  outcome         text not null default '',
  metric          text not null default '',
  metric_label    text not null default '',
  sort_order      integer not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. tech_stack — technology badges
-- ----------------------------------------------------------------------------
create table if not exists public.tech_stack (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  category   text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. leads — Project Discovery form submissions
-- ----------------------------------------------------------------------------
create table if not exists public.leads (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null,
  work_email       text not null,
  company          text,
  service_needed   text,
  estimated_budget text,
  project_brief    text,
  status           text not null default 'new'
                     check (status in ('new', 'contacted', 'proposal', 'closed')),
  created_at       timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Row Level Security — enabled on every table
-- ----------------------------------------------------------------------------
alter table public.site_settings  enable row level security;
alter table public.services       enable row level security;
alter table public.process_steps  enable row level security;
alter table public.case_studies   enable row level security;
alter table public.tech_stack     enable row level security;
alter table public.leads          enable row level security;

-- Drop policies first so this script is safe to re-run.
drop policy if exists "Public can read site settings"         on public.site_settings;
drop policy if exists "Admins can manage site settings"       on public.site_settings;
drop policy if exists "Public can read active services"       on public.services;
drop policy if exists "Admins can manage services"            on public.services;
drop policy if exists "Public can read process steps"         on public.process_steps;
drop policy if exists "Admins can manage process steps"       on public.process_steps;
drop policy if exists "Public can read published case studies" on public.case_studies;
drop policy if exists "Admins can manage case studies"        on public.case_studies;
drop policy if exists "Public can read visible tech stack"    on public.tech_stack;
drop policy if exists "Admins can manage tech stack"          on public.tech_stack;
drop policy if exists "Public can submit leads"               on public.leads;
drop policy if exists "Admins can read leads"                 on public.leads;
drop policy if exists "Admins can update leads"               on public.leads;
drop policy if exists "Admins can delete leads"               on public.leads;

-- site_settings: world-readable, admin-writable.
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated using (true);
create policy "Admins can manage site settings"
  on public.site_settings for all to authenticated using (true) with check (true);

-- services: public sees active rows only; admins manage everything.
create policy "Public can read active services"
  on public.services for select to anon, authenticated
  using (is_active = true or auth.role() = 'authenticated');
create policy "Admins can manage services"
  on public.services for all to authenticated using (true) with check (true);

-- process_steps: public readable (no draft flag); admins manage.
create policy "Public can read process steps"
  on public.process_steps for select to anon, authenticated using (true);
create policy "Admins can manage process steps"
  on public.process_steps for all to authenticated using (true) with check (true);

-- case_studies: public sees published rows; admins manage everything.
create policy "Public can read published case studies"
  on public.case_studies for select to anon, authenticated
  using (is_published = true or auth.role() = 'authenticated');
create policy "Admins can manage case studies"
  on public.case_studies for all to authenticated using (true) with check (true);

-- tech_stack: public sees visible rows; admins manage everything.
create policy "Public can read visible tech stack"
  on public.tech_stack for select to anon, authenticated
  using (is_visible = true or auth.role() = 'authenticated');
create policy "Admins can manage tech stack"
  on public.tech_stack for all to authenticated using (true) with check (true);

-- leads: anyone may INSERT (public form); only signed-in admins may
-- SELECT / UPDATE / DELETE. There is deliberately NO anon SELECT policy, so
-- submitted PII is never publicly readable.
create policy "Public can submit leads"
  on public.leads for insert to anon, authenticated with check (true);
create policy "Admins can read leads"
  on public.leads for select to authenticated using (true);
create policy "Admins can update leads"
  on public.leads for update to authenticated using (true) with check (true);
create policy "Admins can delete leads"
  on public.leads for delete to authenticated using (true);

-- Handy indexes for the admin inbox + ordered public queries.
create index if not exists leads_created_at_idx      on public.leads (created_at desc);
create index if not exists leads_status_idx          on public.leads (status);
create index if not exists services_sort_idx         on public.services (sort_order);
create index if not exists process_sort_idx          on public.process_steps (sort_order);
create index if not exists case_studies_sort_idx     on public.case_studies (sort_order);
create index if not exists tech_stack_sort_idx       on public.tech_stack (sort_order);

-- ----------------------------------------------------------------------------
-- Seed data — mirrors the current hard-coded public content so running this
-- script changes nothing visually until you edit values in /admin.
-- (ON CONFLICT / NOT EXISTS guards make re-runs safe.)
-- ----------------------------------------------------------------------------
insert into public.site_settings (
  id, hero_badge, headline, headline_accent, subheadline,
  primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href,
  contact_email, whatsapp_number, location, footer_copyright,
  auto_rotate_speed, show_hud_badges
) values (
  1,
  'EMERGING TECHNOLOGY COMPANY',
  'Turning Ideas Into Intelligent Technology.',
  'Intelligent Technology',
  'Kesarin Tech is an emerging technology company building modern software, AI-powered solutions, and intelligent automation to help businesses move forward.',
  'Explore What We Build', '#services',
  'Start a Conversation', '#contact',
  'hello@kesarintech.com',
  '',                                   -- set your WhatsApp digits here or in /admin
  'India / Global Remote',
  '© 2026 Kesarin Tech. All rights reserved.',
  0.65, false
)
on conflict (id) do nothing;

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

insert into public.process_steps (step_number, title, description, sort_order)
select * from (values
  (1, 'Discovery',
   'We learn about your business, your goals and the problem you want to solve — and talk honestly about whether we are the right fit.', 1),
  (2, 'Planning',
   'We define the scope, choose a suitable architecture and agree a realistic roadmap before any development begins.', 2),
  (3, 'Development',
   'We build the solution in stages, with progress you can review — focused on clean, maintainable code.', 3),
  (4, 'Testing',
   'We validate functionality, usability and performance, and fix what testing reveals before launch.', 4),
  (5, 'Launch & Support',
   'We deploy the solution, hand over documentation, and provide the ongoing support agreed for your project.', 5)
) as v(step_number, title, description, sort_order)
where not exists (select 1 from public.process_steps p where p.title = v.title);

insert into public.case_studies (title, tags, problem, architecture, outcome, metric, metric_label, sort_order, is_published)
select * from (values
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
   'Experiment', '', 3, true)
) as v(title, tags, problem, architecture, outcome, metric, metric_label, sort_order, is_published)
where not exists (select 1 from public.case_studies c where c.title = v.title);

insert into public.tech_stack (name, category, sort_order, is_visible)
select * from (values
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
  ('API Integrations',    'AI & Automation', 16, true)
) as v(name, category, sort_order, is_visible)
where not exists (select 1 from public.tech_stack t where t.name = v.name);


