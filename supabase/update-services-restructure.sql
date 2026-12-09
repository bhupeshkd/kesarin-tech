-- ============================================================================
-- Kesarin Tech — Services restructure (canonical five services)
-- ============================================================================
-- Run this once in the Supabase SQL Editor to replace the previous four
-- generic service categories with the five specific offerings:
--   01 Business Website Development
--   02 Admin Panel Development
--   03 E-commerce Development
--   04 Internal Dashboards & Business Systems
--   05 Business Automation & AI Solutions
--
-- Idempotent and safe to re-run. The old titles are renamed in place
-- (preserving row ids and admin history) where they still exist; any
-- missing service is inserted; any other active service rows beyond the
-- canonical five are deactivated so the public site shows exactly five.
-- Until this runs, the site code falls back to the verified defaults, so
-- nothing stale renders publicly.
-- ============================================================================

-- 1. Rename/rewrite the four legacy rows in place -----------------------------
update public.services
set title = 'Business Website Development',
    description = 'Professional websites designed to establish your online presence, showcase your business, and turn visitors into potential customers.',
    icon = 'globe', span = 'normal', visual = null,
    tags = array['Corporate & Business Websites','Startup Websites','Portfolio Websites','Landing Pages','Service-Based Business Websites','Responsive Website Redesigns'],
    sort_order = 1, is_active = true
where title = 'Web Applications';

update public.services
set title = 'Admin Panel Development',
    description = 'Custom administration systems that help businesses manage their website, application, users, content, and business data from one central dashboard.',
    icon = 'layout-dashboard', span = 'normal', visual = null,
    tags = array['Custom Admin Dashboards','User & Role Management','Content Management Systems','Product & Inventory Management','Data Management','Reporting & Administration Tools'],
    sort_order = 2, is_active = true
where title = 'Custom Software Development';

update public.services
set title = 'Business Automation & AI Solutions',
    description = 'Intelligent automation systems that connect business tools, automate repetitive tasks, and improve customer communication.',
    icon = 'workflow', span = 'normal', visual = null,
    tags = array['CRM & Lead Management Automation','WhatsApp & Email Automation','AI Chatbots & Assistants','Automated Follow-up Systems','Workflow Automation','API & Third-Party Integrations'],
    sort_order = 5, is_active = true
where title = 'AI & Workflow Automation';

update public.services
set is_active = false

-- 2. Insert any canonical services still missing ------------------------------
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

-- 3. Deactivate anything beyond the canonical five ---------------------------
update public.services
set is_active = false
where title not in (
  'Business Website Development',
  'Admin Panel Development',
  'E-commerce Development',
  'Internal Dashboards & Business Systems',
  'Business Automation & AI Solutions'
);

where title = 'Business Integrations';
