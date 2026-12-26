-- Sahaay demo: creates the faq_entries table. FICTIONAL DATA ONLY.
-- Run this once. Website visitors can read published rows and nothing else.

-- 1. Create the table.
create table public.faq_entries (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Turn on Row Level Security: no rows are visible unless a policy allows it.
alter table public.faq_entries enable row level security;

-- 3. Remove any default permissions, then give back reading only.
--    "anon" is a visitor who isn't logged in; "authenticated" is one who is.
revoke all on table public.faq_entries from public, anon, authenticated;
grant select on table public.faq_entries to anon, authenticated;

-- 4. Of the rows in the table, visitors may read only the published ones.
--    There are deliberately no insert, update or delete policies.
create policy "Public can read published FAQs"
  on public.faq_entries
  for select
  to anon, authenticated
  using (is_published = true);

-- 5. Add three fictional FAQs.
insert into public.faq_entries (question, answer, is_published) values
  ('Where is my order?',
   'Demo order #DEMO-1042 is on its way and should arrive in 2 to 3 days.', true),
  ('How do I get a refund?',
   'In this demo, you can return an item within 30 days for a full refund.', true),
  ('How do I change my address?',
   'In this demo, you can change your address any time before the item ships.', true);
