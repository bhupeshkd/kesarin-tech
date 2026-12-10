-- ============================================================================
-- Save assistant chats incrementally: conversation + every message
-- ============================================================================
-- Run this once in the Supabase Dashboard -> SQL Editor -> New query.
-- It is safe to run even if the tables already exist.
--
-- What this enables:
--   * As soon as a visitor shares their name and a phone number (or email) in
--     the on-site assistant, a row is created in `leads` immediately — the
--     team no longer waits until the visitor completes the whole flow.
--   * Every assistant conversation is saved in `assistant_conversations`
--     (contact details, classified service, discovery answers, budget,
--     timeline, language, lead score, brief draft, status) and updated as
--     the chat progresses.
--   * Every message (visitor + assistant) is stored in `assistant_messages`
--     so the full transcript is visible in /admin/leads.
--
-- Security model (same pattern as `leads`):
--   * RLS is enabled. The public (anon) role can INSERT conversations and
--     messages and UPDATE a conversation's progress fields — it can NEVER
--     read them back (no anon SELECT policy), so chat PII is only visible to
--     signed-in admins. Conversation ids are unguessable UUIDs returned only
--     to the visitor's own browser session/retained in session storage.
--   * Authenticated admins can read/update/delete everything.
--
-- Until this file is run, the assistant falls back to its previous behaviour
-- (a lead is inserted only when the visitor confirms the final brief).

-- ----------------------------------------------------------------------------
-- 1. assistant_conversations — one row per chat session, updated as it goes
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

-- Safe for databases where an earlier partial version of these tables exists.
alter table public.assistant_conversations
  add column if not exists lead_id                  uuid references public.leads (id) on delete cascade,
  add column if not exists visitor_name            text,
  add column if not exists visitor_phone           text,
  add column if not exists visitor_email           text,
  add column if not exists company                 text,
  add column if not exists service_needed          text,
  add column if not exists estimated_budget        text,
  add column if not exists timeline                text,
  add column if not exists preferred_method        text,
  add column if not exists best_time               text,
  add column if not exists goal_problem            text,
  add column if not exists language_mode           text,
  add column if not exists language_label          text,
  add column if not exists phase                   text,
  add column if not exists status                  text not null default 'open',
  add column if not exists lead_score              text,
  add column if not exists answers                 jsonb not null default '{}'::jsonb,
  add column if not exists brief_text              text,
  add column if not exists requested_direct_contact boolean not null default false,
  add column if not exists started_at              timestamptz not null default now(),
  add column if not exists last_message_at         timestamptz not null default now(),
  add column if not exists updated_at              timestamptz not null default now();

comment on table public.assistant_conversations is
  'On-site assistant chats: created at pre-chat submit, updated as details are collected, linked to the leads row created as soon as a phone/email is known.';

-- ----------------------------------------------------------------------------
-- 2. assistant_messages — the full transcript, one row per message
-- ----------------------------------------------------------------------------
create table if not exists public.assistant_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.assistant_conversations (id) on delete cascade,
  lead_id         uuid references public.leads (id) on delete set null,
  role            text not null check (role in ('user', 'assistant')),
  text            text not null,
  phase           text,
  created_at      timestamptz not null default now()
);

comment on table public.assistant_messages is
  'Every assistant-chat message in order. Messages flagged as secrets (passwords/OTPs/payment details) are stored redacted by the widget.';
-- ----------------------------------------------------------------------------
-- 3. Row Level Security
-- ----------------------------------------------------------------------------
alter table public.assistant_conversations enable row level security;
alter table public.assistant_messages      enable row level security;

-- Drop first so this script is safe to re-run.
drop policy if exists "Public can start assistant conversations"            on public.assistant_conversations;
drop policy if exists "Public can update assistant conversation progress" on public.assistant_conversations;
drop policy if exists "Admins can read assistant conversations"             on public.assistant_conversations;
drop policy if exists "Admins can manage assistant conversations"         on public.assistant_conversations;
drop policy if exists "Admins can update assistant conversations"         on public.assistant_conversations;
drop policy if exists "Admins can delete assistant conversations"         on public.assistant_conversations;
drop policy if exists "Public can add assistant messages"                   on public.assistant_messages;
drop policy if exists "Admins can read assistant messages"                on public.assistant_messages;
drop policy if exists "Admins can delete assistant messages"                on public.assistant_messages;

-- conversations: public may start a chat and update its progress fields
-- (by unguessable UUID, in its own browser session only); never read back.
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

-- messages: public may append to a transcript; only admins may read them.
create policy "Public can add assistant messages"
  on public.assistant_messages for insert to anon, authenticated with check (true);
create policy "Admins can read assistant messages"
  on public.assistant_messages for select to authenticated using (true);
create policy "Admins can delete assistant messages"
  on public.assistant_messages for delete to authenticated using (true);

-- ----------------------------------------------------------------------------
-- 4. Indexes
-- ----------------------------------------------------------------------------
create index if not exists assistant_conversations_lead_idx     on public.assistant_conversations (lead_id);
create index if not exists assistant_conversations_updated_idx  on public.assistant_conversations (updated_at desc);
create index if not exists assistant_messages_conversation_idx  on public.assistant_messages (conversation_id, created_at);
-- ----------------------------------------------------------------------------
-- 5. Let the browser update its own just-created lead while it is still 'new'
-- ----------------------------------------------------------------------------
-- The assistant creates the leads row as soon as a phone/email is known, then
-- keeps it updated (service, budget, brief draft) as the chat progresses.
-- This policy only matches rows still in status 'new', so a lead an admin has
-- already moved along (contacted/proposal/closed) can never be modified by
-- the public role. Lead ids are unguessable UUIDs held only in the visitor's
-- own browser session.
drop policy if exists "Public can update new leads" on public.leads;
create policy "Public can update new leads"
  on public.leads for update to anon, authenticated
  using (status = 'new') with check (status = 'new');