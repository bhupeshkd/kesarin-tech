-- ============================================================================
-- Kesarin Tech — expand the public tech stack (run once in Supabase SQL Editor)
-- ============================================================================
-- Adds the broader toolkit (Claude Code, OpenAI APIs, FastAPI/Flask/Express,
-- GraphQL, Firebase/Redis/Docker/Vercel, WhatsApp Business API, Razorpay,
-- Stripe, Flutter, JavaScript, HTML & CSS, AI Chatbots) to the existing rows.
--
-- Idempotent: safe to re-run. Existing canonical names are refreshed to the
-- new category / sort order / visibility; admin-added custom items are left
-- untouched. Mirrors DEFAULT_TECH_STACK in lib/site-data.ts and the seeds in
-- supabase/schema.sql — after this runs, the hero ticker and the Tech Stack
-- section both show the expanded list from the database.
-- ============================================================================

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

-- Refresh canonical rows (category, order, visibility) so the display order
-- matches the code defaults. Custom / admin-added names are not in this list.
update public.tech_stack t
set category = v.category, sort_order = v.sort_order, is_visible = true
from (values
  ('LLM Applications',       'AI & Automation',           1),
  ('AI Agents',              'AI & Automation',           2),
  ('Workflow Automation',    'AI & Automation',           3),
  ('Claude Code',            'AI & Automation',           4),
  ('OpenAI APIs',            'AI & Automation',           5),
  ('AI Chatbots',            'AI & Automation',           6),
  ('React',                  'Software Development',      7),
  ('Next.js',                'Software Development',      8),
  ('TypeScript',             'Software Development',      9),
  ('JavaScript',             'Software Development',      10),
  ('Tailwind CSS',           'Software Development',      11),
  ('HTML & CSS',             'Software Development',      12),
  ('Flutter',                'Software Development',      13),
  ('Python',                 'Backend & APIs',            14),
  ('Django',                 'Backend & APIs',            15),
  ('FastAPI',                'Backend & APIs',            16),
  ('Flask',                  'Backend & APIs',            17),
  ('Node.js',                'Backend & APIs',            18),
  ('Express.js',             'Backend & APIs',            19),
  ('REST APIs',              'Backend & APIs',            20),
  ('GraphQL',                'Backend & APIs',            21),
  ('PostgreSQL',             'Database & Infrastructure', 22),
  ('MySQL',                  'Database & Infrastructure', 23),
  ('SQLite',                 'Database & Infrastructure', 24),
  ('Supabase',               'Database & Infrastructure', 25),
  ('Firebase',               'Database & Infrastructure', 26),
  ('Redis',                  'Database & Infrastructure', 27),
  ('Docker',                 'Database & Infrastructure', 28),
  ('Vercel',                 'Database & Infrastructure', 29),
  ('API Integrations',       'Integrations',              30),
  ('Webhooks',               'Integrations',              31),
  ('WhatsApp Business API',  'Integrations',              32),
  ('Razorpay',               'Integrations',              33),
  ('Stripe',                 'Integrations',              34)
) as v(name, category, sort_order)
where t.name = v.name;
