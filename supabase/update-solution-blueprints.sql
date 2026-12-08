-- Reframe the seeded case studies as solution blueprints (Kesarin has no client
-- projects to showcase yet). Run once in Supabase Dashboard -> SQL Editor.
-- Only rows whose text still matches the original seed are changed, so any
-- edits you already made in /admin are left alone.
begin;
update public.case_studies set problem = 'Clinics, coaches, and consultancies often juggle intake forms, status updates, and follow-ups across spreadsheets and inboxes, so leads slip through.' where problem = 'Client intake, status updates, and follow-ups were handled manually across spreadsheets and inboxes.';
update public.case_studies set architecture = 'Automated patient/client intake, a real-time status tracking dashboard, and webhook-driven CRM follow-ups on Next.js and Supabase.' where architecture = 'Automated patient/client intake, a real-time status tracking dashboard, and webhook-driven CRM follow-ups.';
update public.case_studies set outcome = 'Designed to automate most repetitive admin work, with a 70% reduction in manual admin time as the target, while every client journey stays tracked in real time.' where outcome = 'Cut manual admin time by 70%.';
update public.case_studies set metric_label = 'admin-time reduction goal' where metric_label = 'manual admin time';
update public.case_studies set problem = 'Wholesale inquiries that arrive outside business hours often go cold before a sales rep can reply.' where problem = 'Wholesale inquiries arrived outside business hours and went cold before the sales team could respond.';
update public.case_studies set outcome = 'Every buyer inquiry captured and qualified 24/7, then routed instantly to the right sales owner.' where outcome = 'Qualified wholesale buyers are captured around the clock.';
update public.case_studies set problem = 'Growing teams end up with lead scoring, notifications, and reporting spread across disconnected tools with no single view.' where problem = 'Lead scoring, notifications, and reporting were spread across disconnected tools with no single view.';
update public.case_studies set outcome = 'One live command center for scoring, outreach, and analytics, with no manual coordination overhead.' where outcome = 'One command center for scoring, outreach, and live performance data.';
commit;
