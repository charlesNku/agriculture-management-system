-- AgriCollect database schema
-- Run in the Supabase SQL Editor. All tables start with RLS enabled and no
-- client access policies; add role-specific policies before connecting the app.

create table if not exists public.collection_centres (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  district text not null,
  capacity_kg numeric(12, 2) not null check (capacity_kg > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.farmers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  phone text not null,
  district text not null,
  sector text not null,
  cell text not null,
  village text not null,
  collection_centre_id uuid references public.collection_centres(id) on delete set null,
  crops text[] not null default '{}',
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

alter table public.farmers
  add column if not exists cell text not null default '';
alter table public.farmers alter column cell drop default;

create table if not exists public.buyers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text unique,
  district text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in (
    'admin', 'manager', 'officer', 'inspector', 'storekeeper',
    'finance', 'transport', 'farmer', 'buyer'
  )),
  farmer_id uuid unique references public.farmers(id) on delete set null,
  buyer_id uuid unique references public.buyers(id) on delete set null,
  created_at timestamptz not null default now(),
  check (farmer_id is null or role = 'farmer'),
  check (buyer_id is null or role = 'buyer')
);

create table if not exists public.collection_schedules (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.farmers(id) on delete restrict,
  collection_centre_id uuid references public.collection_centres(id) on delete set null,
  crop text not null,
  expected_quantity_kg numeric(12, 2) not null check (expected_quantity_kg > 0),
  scheduled_for timestamptz not null,
  status text not null default 'Scheduled'
    check (status in ('Scheduled', 'Completed', 'Cancelled', 'Missed')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  receipt text not null unique,
  farmer_id uuid not null references public.farmers(id) on delete restrict,
  collection_centre_id uuid references public.collection_centres(id) on delete set null,
  crop text not null,
  variety text,
  gross_weight_kg numeric(12, 2) not null check (gross_weight_kg > 0),
  container_weight_kg numeric(12, 2) not null default 0
    check (container_weight_kg >= 0),
  net_weight_kg numeric(12, 2) not null check (net_weight_kg > 0),
  accepted_weight_kg numeric(12, 2) not null default 0
    check (accepted_weight_kg >= 0),
  rejected_weight_kg numeric(12, 2) not null default 0
    check (rejected_weight_kg >= 0),
  grade text check (grade in ('A', 'B', 'C')),
  rejection_reason text,
  price_per_kg numeric(12, 2) not null default 0 check (price_per_kg >= 0),
  delivery_date date not null default current_date,
  status text not null default 'Awaiting inspection'
    check (status in ('Awaiting inspection', 'Confirmed')),
  inspected_at timestamptz,
  inspected_by uuid references public.profiles(user_id) on delete set null,
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  check (gross_weight_kg - container_weight_kg = net_weight_kg),
  check (
    (inspected_at is null and accepted_weight_kg = 0 and rejected_weight_kg = 0)
    or
    (inspected_at is not null and accepted_weight_kg + rejected_weight_kg = net_weight_kg)
  )
);

create table if not exists public.produce_batches (
  id uuid primary key default gen_random_uuid(),
  batch_number text not null unique,
  delivery_id uuid not null unique references public.deliveries(id) on delete restrict,
  quantity_kg numeric(12, 2) not null check (quantity_kg >= 0),
  available_kg numeric(12, 2) not null check (available_kg >= 0),
  reserved_kg numeric(12, 2) not null default 0 check (reserved_kg >= 0),
  dispatched_kg numeric(12, 2) not null default 0 check (dispatched_kg >= 0),
  created_at timestamptz not null default now(),
  check (available_kg + dispatched_kg <= quantity_kg),
  check (reserved_kg <= available_kg)
);

create table if not exists public.farmer_payments (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.deliveries(id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0),
  payment_date date not null default current_date,
  method text not null check (method in ('Cash', 'Bank transfer', 'Mobile money')),
  reference text not null unique,
  recorded_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.buyer_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  buyer_id uuid not null references public.buyers(id) on delete restrict,
  crop text not null,
  grade text not null check (grade in ('A', 'B', 'C')),
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  status text not null default 'Pending'
    check (status in ('Pending', 'Approved', 'Cancelled')),
  order_date date not null default current_date,
  approved_by uuid references public.profiles(user_id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_number text not null unique,
  order_id uuid not null references public.buyer_orders(id) on delete restrict,
  batch_id uuid not null references public.produce_batches(id) on delete restrict,
  vehicle text not null,
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  departure_at timestamptz not null,
  status text not null default 'Scheduled'
    check (status in ('Scheduled', 'Departed', 'Delivered', 'Cancelled')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.stock_losses (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.produce_batches(id) on delete restrict,
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  reason text not null,
  approval_reference text,
  recorded_by uuid references public.profiles(user_id) on delete set null,
  loss_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.produce_prices (
  id uuid primary key default gen_random_uuid(),
  crop text not null,
  grade text not null check (grade in ('A', 'B', 'C')),
  price_per_kg numeric(12, 2) not null check (price_per_kg >= 0),
  status text not null default 'Pending'
    check (status in ('Pending', 'Approved', 'Rejected')),
  effective_on date not null default current_date,
  approved_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(user_id) on delete cascade,
  title text not null,
  body text not null,
  type text not null default 'info' check (type in ('info', 'warning', 'error')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(user_id) on delete set null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_email text,
  target_user_id uuid references auth.users(id) on delete set null,
  target_email text,
  action text not null check (action in (
    'account_updated', 'account_disabled', 'account_restored', 'account_deleted'
  )),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs
  drop constraint if exists admin_audit_logs_action_check;
alter table public.admin_audit_logs
  add constraint admin_audit_logs_action_check
  check (action in (
    'account_updated', 'account_disabled', 'account_restored', 'account_deleted'
  ));

create index if not exists farmers_centre_id_idx
  on public.farmers(collection_centre_id);
create index if not exists schedules_farmer_date_idx
  on public.collection_schedules(farmer_id, scheduled_for);
create index if not exists deliveries_farmer_date_idx
  on public.deliveries(farmer_id, delivery_date desc);
create index if not exists batches_delivery_id_idx
  on public.produce_batches(delivery_id);
create index if not exists payments_delivery_id_idx
  on public.farmer_payments(delivery_id);
create index if not exists orders_buyer_date_idx
  on public.buyer_orders(buyer_id, order_date desc);
create index if not exists dispatches_order_id_idx
  on public.dispatches(order_id);
create index if not exists losses_batch_id_idx
  on public.stock_losses(batch_id);
create index if not exists notifications_user_date_idx
  on public.notifications(user_id, created_at desc);
create index if not exists activity_logs_created_at_idx
  on public.activity_logs(created_at desc);
create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs(created_at desc);

alter table public.collection_centres enable row level security;
alter table public.farmers enable row level security;
alter table public.buyers enable row level security;
alter table public.profiles enable row level security;
alter table public.collection_schedules enable row level security;
alter table public.deliveries enable row level security;
alter table public.produce_batches enable row level security;
alter table public.farmer_payments enable row level security;
alter table public.buyer_orders enable row level security;
alter table public.dispatches enable row level security;
alter table public.stock_losses enable row level security;
alter table public.produce_prices enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;
alter table public.admin_audit_logs enable row level security;
