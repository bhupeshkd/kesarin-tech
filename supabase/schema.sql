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
  icon        text not null default 'layers',   -- bot | code | globe | database | cloud | layers | sparkles | cpu | workflow | smartphone | chart | shield | layout-dashboard | shopping-cart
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
-- 4. case_studies — "What We're Building" internal projects (not client work).
--    `metric` carries a status label (Internal Project / Prototype /
--    Experiment / Concept), never a performance figure. `project_url` is an
--    optional GitHub/demo link — null until a real one exists.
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
  project_url     text,
  sort_order      integer not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now()
);

-- Safe for existing projects created before project_url existed.
alter table public.case_studies
  add column if not exists project_url text;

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
  phone            text,
  company          text,
  service_needed   text,
  estimated_budget text,
  project_brief    text,
  status           text not null default 'new'
                     check (status in ('new', 'contacted', 'proposal', 'closed')),
  created_at       timestamptz not null default now()
);

-- Fresh installs get the column above; existing databases get it here.
alter table public.leads add column if not exists phone text;

-- ----------------------------------------------------------------------------
-- 6b. assistant_conversations + assistant_messages — saved assistant chats.
--     Created in the browser as soon as the pre-chat form is submitted, every
--     message is appended, and a `leads` row (linked via lead_id) is created
--     as soon as a phone/email is known. See add-assistant-conversations.sql
--     for the migration version of this block.
-- ----------------------------------------------------------------------------
create table if not exists public.assistant_conversations (
  id                       uuid primary key default gen_random_uuid(),
  session_id               text not null unique,
  lead_id                  uuid references public.leads (id) on delete cascade,
  visitor_name             text,
  visitor_phone            text,
  visitor_email            text,
  company                  text,
  service_needed           text,
  estimated_budget         text,
  timeline                 text,
  preferred_method         text,
  best_time                text,
  goal_problem             text,
  language_mode            text,
  language_label           text,
  phase                    text,
  status                   text not null default 'open'
                             check (status in ('open', 'brief_ready', 'submitted', 'abandoned')),
  lead_score               text check (lead_score is null or lead_score in ('Hot', 'Warm', 'Cold')),
  answers                  jsonb not null default '{}'::jsonb,
  brief_text               text,
  requested_direct_contact boolean not null default false,
  started_at               timestamptz not null default now(),
  last_message_at          timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create table if not exists public.assistant_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.assistant_conversations (id) on delete cascade,
  lead_id         uuid references public.leads (id) on delete set null,
  role            text not null check (role in ('user', 'assistant')),
  text            text not null,
  phase           text,
  created_at      timestamptz not null default now()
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
alter table public.assistant_conversations enable row level security;
alter table public.assistant_messages      enable row level security;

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
drop policy if exists "Public can update new leads"           on public.leads;
drop policy if exists "Public can start assistant conversations"            on public.assistant_conversations;
drop policy if exists "Public can update assistant conversation progress" on public.assistant_conversations;
drop policy if exists "Admins can read assistant conversations"             on public.assistant_conversations;
drop policy if exists "Admins can manage assistant conversations"         on public.assistant_conversations;
drop policy if exists "Admins can update assistant conversations"         on public.assistant_conversations;
drop policy if exists "Admins can delete assistant conversations"         on public.assistant_conversations;
drop policy if exists "Public can add assistant messages"                   on public.assistant_messages;
drop policy if exists "Admins can read assistant messages"                on public.assistant_messages;
drop policy if exists "Admins can delete assistant messages"              on public.assistant_messages;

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
-- The assistant creates its lead row as soon as a phone/email is known, then
-- keeps it updated while it is still 'new' (unguessable UUID, visitor's own
-- session only). Once an admin moves a lead along, the public role can no
-- longer touch it. See add-assistant-conversations.sql.
create policy "Public can update new leads"
  on public.leads for update to anon, authenticated
  using (status = 'new') with check (status = 'new');

-- assistant_conversations: public may start a chat and update its progress
-- fields (unguessable UUID, own browser session only) but never read it back;
-- signed-in admins manage everything.
create policy "Public can start assistant conversations"
  on public.assistant_conversations for insert to anon, authenticated with check (true);
create policy "Public can update assistant conversation progress"
  on public.assistant_conversations for update to anon, authenticated
  using (true) with check (true);
create policy "Admins can read assistant conversations"
  on public.assistant_conversations for select to authenticated using (true);
-- PostgreSQL policies are per-command, so UPDATE and DELETE need separate
-- policies (FOR UPDATE, DELETE is a syntax error).
create policy "Admins can update assistant conversations"
  on public.assistant_conversations for update to authenticated
  using (true) with check (true);
create policy "Admins can delete assistant conversations"
  on public.assistant_conversations for delete to authenticated
  using (true);

-- assistant_messages: public may append; only signed-in admins may read.
create policy "Public can add assistant messages"
  on public.assistant_messages for insert to anon, authenticated with check (true);
create policy "Admins can read assistant messages"
  on public.assistant_messages for select to authenticated using (true);
create policy "Admins can delete assistant messages"
  on public.assistant_messages for delete to authenticated using (true);

-- Handy indexes for the admin inbox + ordered public queries.
create index if not exists leads_created_at_idx      on public.leads (created_at desc);
create index if not exists leads_status_idx          on public.leads (status);
create index if not exists services_sort_idx         on public.services (sort_order);
create index if not exists process_sort_idx          on public.process_steps (sort_order);
create index if not exists case_studies_sort_idx     on public.case_studies (sort_order);
create index if not exists tech_stack_sort_idx       on public.tech_stack (sort_order);
create index if not exists assistant_conversations_lead_idx     on public.assistant_conversations (lead_id);
create index if not exists assistant_conversations_updated_idx  on public.assistant_conversations (updated_at desc);
create index if not exists assistant_messages_conversation_idx  on public.assistant_messages (conversation_id, created_at);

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
  'SOFTWARE DEVELOPMENT · AI · AUTOMATION',
  'Engineering Tomorrow. Building Today.',
  'Building Today',
  'We build intelligent software, AI-powered solutions, and automation systems that help businesses operate smarter, move faster, and grow confidently.',
  'Let''s Build Something', '#contact',
  'Explore Our Work', '#work',
  'kesarintech@gmail.com',
  '',                                   -- set your WhatsApp digits here or in /admin
  'India / Global Remote',
  '© 2026 Kesarin Tech. All rights reserved.',
  0.65, false
)
on conflict (id) do nothing;

insert into public.services (title, description, span, icon, tags, visual, sort_order, is_active)
select * from (values
  ('Business Website Development',
   'Professional websites designed to establish your online presence, showcase your business, and turn visitors into potential customers.',
   'normal', 'globe', array['Corporate & Business Websites','Startup Websites','Portfolio Websites','Landing Pages','Service-Based Business Websites','Responsive Website Redesigns'], null, 1, true),
  ('Admin Panel Development',
   'Custom administration systems that help businesses manage their website, application, users, content, and business data from one central dashboard.',
   'normal', 'layout-dashboard', array['Custom Admin Dashboards','User & Role Management','Content Management Systems','Product & Inventory Management','Data Management','Reporting & Administration Tools'], null, 2, true),
  ('E-commerce Development',
   'Feature-rich online stores that help businesses showcase products, manage orders, accept payments, and sell online.',
   'normal', 'shopping-cart', array['Custom E-commerce Websites','Product Catalogues','Shopping Cart & Checkout','Payment Gateway Integration','Order Management','Inventory Management'], null, 3, true),
  ('Internal Dashboards & Business Systems',
   'Purpose-built business applications that help teams organize daily operations, monitor performance, and manage information efficiently.',
   'normal', 'chart', array['Sales & CRM Dashboards','Employee Management Systems','Inventory Tracking Systems','Business Analytics Dashboards','Internal Management Portals','Custom Business Applications'], null, 4, true),
  ('Business Automation & AI Solutions',
   'Intelligent automation systems that connect business tools, automate repetitive tasks, and improve customer communication.',
   'normal', 'workflow', array['CRM & Lead Management Automation','WhatsApp & Email Automation','AI Chatbots & Assistants','Automated Follow-up Systems','Workflow Automation','API & Third-Party Integrations'], null, 5, true)
) as v(title, description, span, icon, tags, visual, sort_order, is_active)
where not exists (select 1 from public.services s where s.title = v.title);

insert into public.process_steps (step_number, title, description, sort_order)
select * from (values
  (1, 'Discovery',
   'Understand the business requirements and challenges — what you''re trying to solve, and for whom, before talking about technology.', 1),
  (2, 'Planning & Architecture',
   'Define the scope, technical approach, and implementation roadmap — agreed with you before any development begins.', 2),
  (3, 'Development',
   'Build, integrate, and test the solution — with progress you can review along the way.', 3),
  (4, 'Delivery & Improvement',
   'Deploy, gather feedback, and provide agreed support — so the solution keeps improving after launch.', 4)
) as v(step_number, title, description, sort_order)
where not exists (select 1 from public.process_steps p where p.title = v.title);

insert into public.case_studies (title, tags, problem, architecture, outcome, metric, metric_label, project_url, sort_order, is_published)
select * from (values
  ('Kesarin Tech Website & Admin Dashboard',
   array['Next.js','Supabase','TypeScript'],
   'A new technology company needs a credible online presence and a simple way to receive and manage project inquiries.',
   'This website, with a Supabase-backed admin dashboard for managing content and a private inbox for project inquiries — designed and built in-house.',
   'A working example of the quality of engineering we bring to client projects: fast, accessible, and easy to maintain. This is the site you''re browsing — try the assistant and the project inquiry form.',
   'Internal Project', '', 'https://github.com/bhupeshkd/kesarin-tech', 1, true),
  ('AI-Powered Business Assistant',
   array['LLM Workflows','Conversational AI'],
   'Small teams spend hours answering the same questions from customers and visitors, and important enquiries can be missed.',
   'A conversational assistant prototype that answers common questions from approved information and guides visitors to a project inquiry when a human conversation is needed. You can try the assistant on this page.',
   'An exploration of how AI assistants can handle routine questions responsibly, while keeping humans in control where it matters.',
   'Prototype', '', null, 2, true),
  ('Workflow Automation Experiments',
   array['Python','APIs','Webhooks'],
   'Repetitive follow-ups, status updates and data entry across disconnected tools quietly consume teams'' time.',
   'Small internal experiments connecting tools with APIs and webhooks — capturing information, routing it to the right place, and notifying people automatically.',
   'Practical experiments in removing manual busywork, done step by step with human oversight.',
   'Experiment', '', null, 3, true)
) as v(title, tags, problem, architecture, outcome, metric, metric_label, project_url, sort_order, is_published)
where not exists (select 1 from public.case_studies c where c.title = v.title);

insert into public.tech_stack (name, category, sort_order, is_visible)
select * from (values
  ('LLM Applications',       'AI & Automation',           1  , true),
  ('AI Agents',              'AI & Automation',           2  , true),
  ('Workflow Automation',    'AI & Automation',           3  , true),
  ('Claude Code',            'AI & Automation',           4  , true),
  ('OpenAI APIs',            'AI & Automation',           5  , true),
  ('AI Chatbots',            'AI & Automation',           6  , true),
  ('React',                  'Software Development',      7  , true),
  ('Next.js',                'Software Development',      8  , true),
  ('TypeScript',             'Software Development',      9  , true),
  ('JavaScript',             'Software Development',      10 , true),
  ('Tailwind CSS',           'Software Development',      11 , true),
  ('HTML & CSS',             'Software Development',      12 , true),
  ('Flutter',                'Software Development',      13 , true),
  ('Python',                 'Backend & APIs',            14 , true),
  ('Django',                 'Backend & APIs',            15 , true),
  ('FastAPI',                'Backend & APIs',            16 , true),
  ('Flask',                  'Backend & APIs',            17 , true),
  ('Node.js',                'Backend & APIs',            18 , true),
  ('Express.js',             'Backend & APIs',            19 , true),
  ('REST APIs',              'Backend & APIs',            20 , true),
  ('GraphQL',                'Backend & APIs',            21 , true),
  ('PostgreSQL',             'Database & Infrastructure', 22 , true),
  ('MySQL',                  'Database & Infrastructure', 23 , true),
  ('SQLite',                 'Database & Infrastructure', 24 , true),
  ('Supabase',               'Database & Infrastructure', 25 , true),
  ('Firebase',               'Database & Infrastructure', 26 , true),
  ('Redis',                  'Database & Infrastructure', 27 , true),
  ('Docker',                 'Database & Infrastructure', 28 , true),
  ('Vercel',                 'Database & Infrastructure', 29 , true),
  ('API Integrations',       'Integrations',              30 , true),
  ('Webhooks',               'Integrations',              31 , true),
  ('WhatsApp Business API',  'Integrations',              32 , true),
  ('Razorpay',               'Integrations',              33 , true),
  ('Stripe',                 'Integrations',              34 , true)
) as v(name, category, sort_order, is_visible)
where not exists (select 1 from public.tech_stack t where t.name = v.name);


