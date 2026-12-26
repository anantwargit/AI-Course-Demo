-- Anant's demo Assistance: chat agents and their sample records.
-- FICTIONAL DATA ONLY. Run this once, after the faq_entries migration.
-- Website visitors can read these tables and nothing else.

-- 1. The agents in the message box menu.
--    data_source says which sample records an agent can look up (if any).
create table public.agents (
  id text primary key,
  name text not null,
  description text not null,
  heading text not null,
  placeholder text not null,
  data_source text check (data_source in ('orders', 'complaints', 'competitors')),
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Each agent's suggested questions and prewritten answers.
--    show_records adds a table of sample records under the answer;
--    status_filter and sort_by choose which records, and in what order.
create table public.agent_responses (
  id bigint generated always as identity primary key,
  agent_id text not null references public.agents (id) on delete cascade,
  prompt text not null,
  response text not null,
  keywords text[] not null default '{}',
  show_records boolean not null default false,
  status_filter text,
  sort_by text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index agent_responses_agent_id_idx on public.agent_responses (agent_id);

-- 3. Made-up records for the agents to look up.
create table public.demo_orders (
  order_number text primary key,
  item text not null,
  status text not null,
  delivery text not null
);

create table public.demo_complaints (
  ticket_number text primary key,
  issue text not null,
  status text not null,
  priority text not null,
  next_step text not null
);

create table public.demo_competitors (
  name text primary key,
  average_price int not null,
  delivery_days int not null,
  rating numeric(2, 1) not null,
  strength text not null
);

-- 4. Security: lock every table, then allow reading only.
alter table public.agents enable row level security;
alter table public.agent_responses enable row level security;
alter table public.demo_orders enable row level security;
alter table public.demo_complaints enable row level security;
alter table public.demo_competitors enable row level security;

revoke all on table public.agents, public.agent_responses, public.demo_orders,
  public.demo_complaints, public.demo_competitors from public, anon, authenticated;
grant select on table public.agents, public.agent_responses, public.demo_orders,
  public.demo_complaints, public.demo_competitors to anon, authenticated;

create policy "Public can read published agents" on public.agents
  for select to anon, authenticated using (is_published = true);
create policy "Public can read published responses" on public.agent_responses
  for select to anon, authenticated using (is_published = true);

-- These records are public because they are made up.
-- Never use a rule like this for real orders or complaints.
create policy "Public can read demo orders" on public.demo_orders
  for select to anon, authenticated using (true);
create policy "Public can read demo complaints" on public.demo_complaints
  for select to anon, authenticated using (true);
create policy "Public can read demo competitors" on public.demo_competitors
  for select to anon, authenticated using (true);

-- 5. The agents. General help answers from the faq_entries table.
insert into public.agents (id, name, description, heading, placeholder, data_source, sort_order, is_published) values
  ('general', 'General help', 'Common questions about the demo shop',
   'Hi there. What can I help you with?', 'Ask a question', null, 1, true),
  ('orders', 'Order assistance', 'Track, list and cancel sample orders',
   'Which order can I check for you?', 'Ask about an order, such as DEMO-1042', 'orders', 2, true),
  ('complaints', 'Complaint tracker', 'Follow up on sample complaints',
   'Let’s look into that complaint.', 'Ask about a complaint, such as CMP-201', 'complaints', 3, true),
  ('competitors', 'Competitive analyzer', 'Compare the demo shop with made-up rivals',
   'How do we compare?', 'Ask about prices, delivery or ratings', 'competitors', 4, true);

insert into public.agent_responses (agent_id, prompt, response, keywords, show_records, status_filter, sort_by, is_published) values
  ('orders', 'Show my recent orders', 'Here are the sample orders on file.',
   '{show,list,all,recent,history,orders}', true, null, null, true),
  ('orders', 'Which orders are delayed?', 'These sample orders are running late.',
   '{delay,late,stuck,waiting}', true, 'Delayed', null, true),
  ('orders', 'Track order DEMO-1042', 'Type an order number, such as DEMO-1042, and I’ll look it up.',
   '{track,where,status,parcel,package,arrive}', false, null, null, true),
  ('orders', 'Can I cancel an order?', 'In this demo, you can cancel an order while it is being packed. Once it ships, you would return it instead.',
   '{cancel,stop}', false, null, null, true),
  ('complaints', 'Show all complaints', 'Here are the sample complaints on file.',
   '{show,list,all,complaints,history}', true, null, null, true),
  ('complaints', 'Which complaints are still open?', 'These sample complaints are still open.',
   '{open,pending,unresolved,waiting}', true, 'Open', null, true),
  ('complaints', 'Check complaint CMP-201', 'Type a complaint number, such as CMP-201, and I’ll look it up.',
   '{check,status,track,update,progress}', false, null, null, true),
  ('complaints', 'How do I raise a complaint?', 'You would share the order number, what went wrong and how you’d like it fixed. This is a demo, so nothing is submitted.',
   '{raise,new,file,report,submit,damaged,broken,wrong}', false, null, null, true),
  ('competitors', 'Compare us with competitors', 'Here is how the demo shop compares with three made-up rivals.',
   '{compare,competitor,competition,rival,versus,analysis,analyze,strength}', true, null, null, true),
  ('competitors', 'Who has the lowest prices?', 'Here are the stores by average price, lowest first.',
   '{price,pricing,cheap,cost,expensive,lowest}', true, null, 'average_price', true),
  ('competitors', 'Who delivers fastest?', 'Here are the stores by delivery time, fastest first.',
   '{deliver,fast,shipping,quick,speed}', true, null, 'delivery_days', true),
  ('competitors', 'Who is rated highest?', 'Here are the stores by customer rating, highest first.',
   '{rated,rating,review,best,highest}', true, null, 'rating', true);

-- 6. The made-up records.
insert into public.demo_orders (order_number, item, status, delivery) values
  ('DEMO-1042', 'Desk lamp', 'On the way', 'Arrives in 2 to 3 days'),
  ('DEMO-1043', 'Blue kettle', 'Delayed', 'Now expected in 5 days'),
  ('DEMO-1044', 'Yoga mat', 'Being packed', 'Ships tomorrow'),
  ('DEMO-1045', 'Travel mug', 'Delivered', 'Left at the front door'),
  ('DEMO-1046', 'Wall clock', 'Delayed', 'Now expected in 4 days');

insert into public.demo_complaints (ticket_number, issue, status, priority, next_step) values
  ('CMP-201', 'Kettle arrived damaged', 'Open', 'High', 'Replacement is being arranged'),
  ('CMP-202', 'Refund not received', 'Open', 'Medium', 'Payments team is checking'),
  ('CMP-203', 'Wrong colour sent', 'Resolved', 'Low', 'Exchange completed'),
  ('CMP-204', 'Late delivery', 'In progress', 'Medium', 'Courier has been contacted');

insert into public.demo_competitors (name, average_price, delivery_days, rating, strength) values
  ('Demo Shop (us)', 720, 3, 4.4, 'Free returns'),
  ('Brindlemoor Goods', 650, 5, 4.1, 'Low prices'),
  ('Kitefall Stores', 810, 1, 4.3, 'Fast delivery'),
  ('Ostrander & Pip', 940, 4, 4.7, 'Premium quality');
