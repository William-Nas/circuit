-- CIRCUIT database schema for Supabase (PostgreSQL).
-- Run this whole file once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query -> Run).

create table if not exists public.customers (
  id text primary key,
  name text not null,
  area text not null,
  type text not null check (type in ('Residential', 'Commercial')),
  phone text not null default '',
  email text not null default '',
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.bills (
  id text primary key,
  customer_id text not null references public.customers (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  due_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id text primary key,
  customer_id text not null references public.customers (id) on delete cascade,
  bill_id text not null references public.bills (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  method text not null check (method in ('Cash', 'Mobile money', 'Bank transfer')),
  date date not null default current_date,
  recorded_by text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.deliveries (
  id text primary key,
  template text not null,
  recipient text not null,
  date text not null,
  status text not null check (status in ('Delivered', 'Sent', 'Scheduled')),
  created_at timestamptz not null default now()
);

create index if not exists bills_customer_id_idx on public.bills (customer_id);
create index if not exists payments_bill_id_idx on public.payments (bill_id);
create index if not exists payments_customer_id_idx on public.payments (customer_id);

-- The browser never reads or writes these tables directly. Only the Next.js
-- server talks to them, with the secret key (which bypasses RLS).
alter table public.customers enable row level security;
alter table public.bills enable row level security;
alter table public.payments enable row level security;
alter table public.deliveries enable row level security;

-- Records a payment and updates the invoice balance in one transaction.
create or replace function public.record_payment(
  p_bill_id text,
  p_amount numeric,
  p_method text,
  p_recorded_by text
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bill public.bills;
  v_payment public.payments;
  v_id text;
begin
  select * into v_bill from public.bills where id = p_bill_id for update;
  if not found then
    raise exception 'Invoice not found.';
  end if;
  if p_amount is null or p_amount <= 0 or p_amount > (v_bill.amount - v_bill.paid_amount) then
    raise exception 'Enter an amount up to the remaining invoice balance.';
  end if;
  loop
    v_id := 'TXN-' || lpad((floor(random() * 100000))::int::text, 5, '0');
    exit when not exists (select 1 from public.payments where id = v_id);
  end loop;
  insert into public.payments (id, customer_id, bill_id, amount, method, date, recorded_by)
  values (v_id, v_bill.customer_id, v_bill.id, p_amount, p_method, current_date, coalesce(nullif(p_recorded_by, ''), 'Admin'))
  returning * into v_payment;
  update public.bills set paid_amount = paid_amount + p_amount where id = v_bill.id returning * into v_bill;
  return json_build_object('payment', to_json(v_payment), 'bill', to_json(v_bill));
end;
$$;

revoke all on function public.record_payment(text, numeric, text, text) from public;
revoke all on function public.record_payment(text, numeric, text, text) from anon, authenticated;

-- Let the server role (secret key) use the tables and the payment function.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.customers, public.bills, public.payments, public.deliveries to service_role;
grant execute on function public.record_payment(text, numeric, text, text) to service_role;

-- Sample records (same as the demo data). Safe to run again: existing ids stay unchanged.
insert into public.customers (id, name, area, type, phone, email, status, created_at) values
  ('CUS-2401', 'Amara Okafor', 'Central Area', 'Residential', '+234 803 555 0184', 'amara.okafor@email.com', 'Active', '2026-12-01T08:00:00Z'),
  ('CUS-2402', 'Greenleaf Café', 'East Route', 'Commercial', '+234 803 555 0217', 'hello@greenleaf.cafe', 'Active', '2026-12-01T08:01:00Z'),
  ('CUS-2403', 'Daniel Mensah', 'West Route', 'Residential', '+234 803 555 0342', 'daniel.mensah@email.com', 'Active', '2026-12-01T08:02:00Z'),
  ('CUS-2404', 'Harbour View Apartments', 'Central Area', 'Commercial', '+234 803 555 0429', 'facilities@harbourview.ng', 'Active', '2026-12-01T08:03:00Z'),
  ('CUS-2405', 'Fatima Bello', 'North Zone', 'Residential', '+234 803 555 0573', 'fatima.bello@email.com', 'Active', '2026-12-01T08:04:00Z'),
  ('CUS-2406', 'The Daily Basket', 'East Route', 'Commercial', '+234 803 555 0621', 'team@dailybasket.ng', 'Active', '2026-12-01T08:05:00Z'),
  ('CUS-2407', 'Chidi Nwosu', 'West Route', 'Residential', '+234 803 555 0788', 'chidi.nwosu@email.com', 'Inactive', '2026-12-01T08:06:00Z'),
  ('CUS-2408', 'Palm Court Hotel', 'North Zone', 'Commercial', '+234 803 555 0864', 'ops@palmcourthotel.ng', 'Active', '2026-12-01T08:07:00Z')
on conflict (id) do nothing;

insert into public.bills (id, customer_id, amount, paid_amount, due_date, created_at) values
  ('INV-2026-1001', 'CUS-2401', 18500, 18500, '2026-12-18', '2026-12-01T12:00:00Z'),
  ('INV-2026-1002', 'CUS-2402', 62000, 30000, '2026-12-18', '2026-12-01T11:00:00Z'),
  ('INV-2026-1003', 'CUS-2403', 18500, 0, '2026-12-19', '2026-12-02T10:00:00Z'),
  ('INV-2026-1004', 'CUS-2404', 95000, 95000, '2026-12-18', '2026-12-02T09:00:00Z'),
  ('INV-2026-1005', 'CUS-2405', 18500, 0, '2026-12-10', '2026-12-01T10:00:00Z'),
  ('INV-2026-1006', 'CUS-2406', 48000, 48000, '2026-12-20', '2026-12-03T10:00:00Z'),
  ('INV-2026-1007', 'CUS-2408', 128000, 64000, '2026-12-21', '2026-12-03T09:00:00Z')
on conflict (id) do nothing;

insert into public.payments (id, customer_id, bill_id, amount, method, date, recorded_by, created_at) values
  ('TXN-59018', 'CUS-2404', 'INV-2026-1004', 95000, 'Bank transfer', '2026-12-18', 'Ada N.', '2026-12-18T10:00:00Z'),
  ('TXN-59017', 'CUS-2401', 'INV-2026-1001', 18500, 'Mobile money', '2026-12-17', 'Ada N.', '2026-12-17T10:00:00Z'),
  ('TXN-59016', 'CUS-2406', 'INV-2026-1006', 48000, 'Cash', '2026-12-16', 'Emeka O.', '2026-12-16T10:00:00Z'),
  ('TXN-59015', 'CUS-2402', 'INV-2026-1002', 30000, 'Mobile money', '2026-12-15', 'Ada N.', '2026-12-15T10:00:00Z'),
  ('TXN-59014', 'CUS-2408', 'INV-2026-1007', 64000, 'Bank transfer', '2026-12-14', 'Emeka O.', '2026-12-14T10:00:00Z')
on conflict (id) do nothing;

insert into public.deliveries (id, template, recipient, date, status, created_at) values
  ('MSG-1094', 'Bills are ready', 'Greenleaf Café', 'Today, 9:42 AM', 'Delivered', '2026-12-18T09:42:00Z'),
  ('MSG-1093', 'Collection is coming', 'Central Area · 84 customers', 'Today, 8:15 AM', 'Delivered', '2026-12-18T08:15:00Z'),
  ('MSG-1092', 'Bill is due in 5 days', 'Amara Okafor', 'Yesterday, 4:30 PM', 'Sent', '2026-12-17T16:30:00Z')
on conflict (id) do nothing;
