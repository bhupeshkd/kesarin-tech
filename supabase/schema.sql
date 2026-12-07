-- ============================================================================
-- BhuvTek Technologies — Admin Dashboard schema (Supabase PostgreSQL)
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
  'ENGINEERING-FIRST SOFTWARE & AI STUDIO',
  'Engineering Intelligent Software & AI Automations That Scale Your Business.',
  'AI Automations',
  'BhuvTek Technologies designs custom AI agents, automated CRM pipelines, and high-performance web applications built for speed, reliability, and measurable growth.',
  'Start Your Project', '#contact',
  'Explore Solutions', '#services',
  'hello@bhuvtek.com',
  '',                                   -- set your WhatsApp digits here or in /admin
  'India / Global Remote',
  '© 2026 BhuvTek Technologies. All rights reserved.',
  0.65, true
)
on conflict (id) do nothing;

insert into public.services (title, description, span, icon, tags, visual, sort_order, is_active)
select * from (values
  ('AI Agents & Workflow Automation',
   'Custom LLM conversational agents, voice bots, GoHighLevel & CRM automation journeys, and automated lead-qualification pipelines that operate 24/7.',
   'wide', 'bot', array['LLM Agents','Voice Bots','GoHighLevel','Lead Qualification'], 'agents', 1, true),
  ('Full-Stack Web & SaaS Engineering',
   'Scalable web applications, client portals, real-time dashboards, and REST/WebSocket APIs engineered with Next.js, Python, FastAPI, and Django.',
   'normal', 'code', array['Next.js','FastAPI','Django'], null, 2, true),
  ('High-Converting Business Websites',
   'Fast, SEO-optimized B2B platforms, digital product showrooms, and custom sales funnels designed for clarity and conversion.',
   'normal', 'globe', array['SEO','Showrooms','Funnels'], null, 3, true),
  ('Cloud, Databases & System Integrations',
   'Resilient relational database architecture (Supabase, PostgreSQL, MySQL), webhook orchestration, and seamless third-party API integrations.',
   'wide', 'database', array['Supabase','PostgreSQL','MySQL','Webhooks'], 'infra', 4, true)
) as v(title, description, span, icon, tags, visual, sort_order, is_active)
where not exists (select 1 from public.services s where s.title = v.title);

insert into public.process_steps (step_number, title, description, sort_order)
select * from (values
  (1, 'Discover & Audit',
   'Map operational bottlenecks, define technical scope, and identify high-ROI automation opportunities.', 1),
  (2, 'System Architecture',
   'Design clean UI wireframes, database schemas, and integration blueprints before writing production code.', 2),
  (3, 'Agile Build & AI Training',
   'Develop full-stack modules and train custom AI workflows with rigorous testing and transparent milestone demos.', 3),
  (4, 'Deploy & Scale',
   'Launch on high-speed cloud infrastructure with analytics, documentation, and ongoing optimization.', 4)
) as v(step_number, title, description, sort_order)
where not exists (select 1 from public.process_steps p where p.title = v.title);

insert into public.case_studies (title, tags, problem, architecture, outcome, metric, metric_label, sort_order, is_published)
select * from (values
  ('AI Consultation & CRM Tracker',
   array['Next.js','Supabase','AI Coach'],
   'Clinics, coaches, and consultancies often juggle intake forms, status updates, and follow-ups across spreadsheets and inboxes, so leads slip through.',
   'Automated patient/client intake, a real-time status tracking dashboard, and webhook-driven CRM follow-ups on Next.js and Supabase.',
   'Designed to automate most repetitive admin work, with a 70% reduction in manual admin time as the target, while every client journey stays tracked in real time.',
   '-70%', 'admin-time reduction goal', 1, true),
  ('B2B Wholesale & Digital Showroom Platform',
   array['Full-Stack Web','Lead Qualification Bot'],
   'Wholesale inquiries that arrive outside business hours often go cold before a sales rep can reply.',
   'Interactive catalog storefront paired with an automated inquiry-routing bot that captures and qualifies wholesale buyers.',
   'Every buyer inquiry captured and qualified 24/7, then routed instantly to the right sales owner.',
   '24/7', 'buyer qualification', 2, true),
  ('Multi-Agent Operations Dashboard',
   array['Python','FastAPI','LLM Workflows'],
   'Growing teams end up with lead scoring, notifications, and reporting spread across disconnected tools with no single view.',
   'Centralized control panel orchestrating automated lead scoring, email/WhatsApp notifications, and real-time analytics.',
   'One live command center for scoring, outreach, and analytics, with no manual coordination overhead.',
   '1', 'unified control panel', 3, true)
) as v(title, tags, problem, architecture, outcome, metric, metric_label, sort_order, is_published)
where not exists (select 1 from public.case_studies c where c.title = v.title);

insert into public.tech_stack (name, category, sort_order, is_visible)
select * from (values
  ('Python',         'Automation & AI',      1,  true),
  ('Next.js',        'Web frontends',        2,  true),
  ('TypeScript',     'Type-safe code',       3,  true),
  ('FastAPI',        'High-speed APIs',      4,  true),
  ('Django',         'Robust backends',      5,  true),
  ('Supabase',       'Auth & realtime',      6,  true),
  ('PostgreSQL',     'Relational data',      7,  true),
  ('OpenAI / LLMs',  'Agents & reasoning',   8,  true),
  ('GoHighLevel',    'CRM automation',       9,  true),
  ('Docker',         'Containerized deploys', 10, true),
  ('Vercel',         'Edge hosting',         11, true)
) as v(name, category, sort_order, is_visible)
where not exists (select 1 from public.tech_stack t where t.name = v.name);


