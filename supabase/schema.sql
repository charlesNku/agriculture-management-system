-- AgriCollect database schema
-- Run in the Supabase SQL Editor. RLS is enabled on all tables; client policies
-- are provided for farmer storage requests, storage fees, and notifications.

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

create table if not exists public.storage_fee_settings (
  id smallint primary key default 1 check (id = 1),
  fee_per_kg numeric(12, 2) check (fee_per_kg is null or fee_per_kg >= 0),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.farmer_delivery_requests (
  id uuid primary key default gen_random_uuid(),
  farmer_user_id uuid not null references auth.users(id) on delete cascade,
  farmer_name text not null,
  farmer_email text not null,
  crop text not null,
  variety text not null,
  collection_centre text not null,
  gross_weight_kg numeric(12, 2) not null check (gross_weight_kg > 0),
  container_weight_kg numeric(12, 2) not null default 0
    check (container_weight_kg >= 0),
  net_weight_kg numeric(12, 2) generated always as
    (gross_weight_kg - container_weight_kg) stored,
  delivery_date date not null default current_date,
  fee_per_kg numeric(12, 2) not null default 10 check (fee_per_kg >= 0),
  storage_fee_amount numeric(14, 2) not null default 0
    check (storage_fee_amount >= 0),
  payment_method text check (payment_method in ('Cash', 'Bank transfer', 'Mobile money')),
  payment_reference text,
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'submitted', 'verified', 'rejected')),
  status text not null default 'awaiting_approval'
    check (status in ('awaiting_approval', 'approved_awaiting_delivery', 'awaiting_confirmation', 'confirmed')),
  payment_verified_by uuid references auth.users(id) on delete set null,
  payment_verified_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  confirmed_by uuid references auth.users(id) on delete set null,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  check (gross_weight_kg > container_weight_kg),
  check ((payment_method is null) = (payment_reference is null)),
  check (
    (payment_status = 'verified' and payment_verified_at is not null)
    or (payment_status <> 'verified' and payment_verified_at is null)
  )
);

alter table public.farmer_delivery_requests
  add column if not exists confirmed_by uuid references auth.users(id) on delete set null;
alter table public.farmer_delivery_requests
  add column if not exists confirmed_at timestamptz;
alter table public.farmer_delivery_requests
  alter column status set default 'awaiting_approval';
alter table public.farmer_delivery_requests
  drop constraint if exists farmer_delivery_requests_status_check;
alter table public.farmer_delivery_requests
  drop constraint if exists farmer_delivery_requests_check3;
alter table public.farmer_delivery_requests
  drop constraint if exists farmer_delivery_requests_approval_check;

-- Normalize legacy rows without invoking user-facing workflow checks or notifications.
drop trigger if exists handle_farmer_delivery_request_update on public.farmer_delivery_requests;
drop trigger if exists notify_farmer_delivery_request_update on public.farmer_delivery_requests;

update public.farmer_delivery_requests
set status = case
      when status in ('awaiting_payment', 'payment_submitted') then 'awaiting_approval'
      else status
    end,
    approved_at = case
      when status = 'confirmed' then coalesce(approved_at, created_at)
      when status in ('awaiting_payment', 'payment_submitted') then null
      else approved_at
    end,
    confirmed_at = case
      when status = 'confirmed' then coalesce(confirmed_at, approved_at, created_at)
      else confirmed_at
    end;

alter table public.farmer_delivery_requests
  add constraint farmer_delivery_requests_status_check
  check (status in ('awaiting_approval', 'approved_awaiting_delivery', 'awaiting_confirmation', 'confirmed'));
alter table public.farmer_delivery_requests
  add constraint farmer_delivery_requests_approval_check
  check (
    (status = 'awaiting_approval' and approved_at is null and confirmed_at is null)
    or (status in ('approved_awaiting_delivery', 'awaiting_confirmation') and approved_at is not null and confirmed_at is null)
    or (status = 'confirmed' and approved_at is not null and confirmed_at is not null)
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

create or replace function public.current_user_has_role(allowed_roles text[])
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = any (allowed_roles),
    false
  );
$$;

create or replace function public.set_public_role_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'requested_role';
begin
  if coalesce(new.raw_app_meta_data ->> 'role', '') = ''
     and requested_role in ('farmer', 'buyer') then
    new.raw_app_meta_data :=
      coalesce(new.raw_app_meta_data, '{}'::jsonb) ||
      jsonb_build_object('role', requested_role);
  end if;
  return new;
end;
$$;

create or replace function public.sync_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  assigned_role text := new.raw_app_meta_data ->> 'role';
begin
  if assigned_role in (
    'admin', 'manager', 'officer', 'inspector', 'storekeeper',
    'finance', 'transport', 'farmer', 'buyer'
  ) then
    insert into public.profiles (user_id, role)
    values (new.id, assigned_role)
    on conflict (user_id) do update set role = excluded.role;
    if tg_op = 'INSERT' and assigned_role = 'farmer' then
      insert into public.notifications (user_id, title, body, type)
      select user_id, 'New farmer registration',
        coalesce(new.raw_user_meta_data ->> 'full_name', new.email) ||
          ' registered as a farmer.',
        'info'
      from public.profiles
      where role = 'admin';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists set_public_role_on_signup on auth.users;
create trigger set_public_role_on_signup
before insert on auth.users
for each row execute function public.set_public_role_on_signup();

drop trigger if exists sync_profile_for_auth_user on auth.users;
create trigger sync_profile_for_auth_user
after insert or update on auth.users
for each row execute function public.sync_profile_for_auth_user();

update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) ||
  jsonb_build_object('role', raw_user_meta_data ->> 'requested_role')
where raw_user_meta_data ->> 'requested_role' in ('farmer', 'buyer')
  and coalesce(raw_app_meta_data ->> 'role', '') = '';

insert into public.profiles (user_id, role)
select id, raw_app_meta_data ->> 'role'
from auth.users
where raw_app_meta_data ->> 'role' in (
  'admin', 'manager', 'officer', 'inspector', 'storekeeper',
  'finance', 'transport', 'farmer', 'buyer'
)
on conflict (user_id) do update set role = excluded.role;

create or replace function public.prepare_farmer_delivery_request()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  auth_name text;
  auth_email text;
begin
  if not public.current_user_has_role(array['farmer']) then
    raise exception 'Only farmer accounts can submit produce deliveries';
  end if;

  if new.gross_weight_kg <= new.container_weight_kg then
    raise exception 'Requested product quantity must be greater than zero';
  end if;

  select coalesce(raw_user_meta_data ->> 'full_name', email), email
  into auth_name, auth_email
  from auth.users
  where id = auth.uid();

  new.farmer_user_id := auth.uid();
  new.farmer_name := coalesce(auth_name, 'Farmer');
  new.farmer_email := coalesce(auth_email, '');
  new.fee_per_kg := 10;
  new.storage_fee_amount := round(
    (new.gross_weight_kg - new.container_weight_kg) * 10,
    2
  );
  new.payment_method := null;
  new.payment_reference := null;
  new.payment_status := 'unpaid';
  new.payment_verified_by := null;
  new.payment_verified_at := null;
  new.status := 'awaiting_approval';
  new.approved_by := null;
  new.approved_at := null;
  new.confirmed_by := null;
  new.confirmed_at := null;
  return new;
end;
$$;

create or replace function public.handle_farmer_delivery_request_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.current_user_has_role(array['farmer']) then
    if old.farmer_user_id <> auth.uid() then
      raise exception 'Farmers can only update their own storage requests';
    elsif old.status = 'awaiting_approval'
       and new.status = old.status
       and old.payment_status in ('unpaid', 'rejected')
       and new.payment_status = 'submitted'
       and new.payment_method is not null
       and new.payment_reference is not null
       and (to_jsonb(new) - array['payment_status', 'payment_method', 'payment_reference']) is not distinct from
           (to_jsonb(old) - array['payment_status', 'payment_method', 'payment_reference']) then
      new.payment_verified_by := null;
      new.payment_verified_at := null;
    elsif old.status = 'approved_awaiting_delivery'
       and new.status = 'awaiting_confirmation'
       and (to_jsonb(new) - 'status') is not distinct from (to_jsonb(old) - 'status') then
      return new;
    else
      raise exception 'Farmers can submit payment details or mark an approved product as sent';
    end if;
  elsif public.current_user_has_role(array['admin']) then
    if old.status = 'awaiting_approval'
       and new.status = old.status
       and old.payment_status = 'submitted'
       and new.payment_status in ('verified', 'rejected')
       and (to_jsonb(new) - array['payment_status', 'payment_verified_by', 'payment_verified_at']) is not distinct from
           (to_jsonb(old) - array['payment_status', 'payment_verified_by', 'payment_verified_at']) then
      if new.payment_status = 'verified' then
        new.payment_verified_by := auth.uid();
        new.payment_verified_at := now();
      else
        new.payment_verified_by := null;
        new.payment_verified_at := null;
      end if;
    elsif old.status = 'awaiting_approval'
       and old.payment_status = 'verified'
       and new.status = 'approved_awaiting_delivery'
       and (to_jsonb(new) - array['status', 'approved_by', 'approved_at']) is not distinct from
           (to_jsonb(old) - array['status', 'approved_by', 'approved_at']) then
      new.approved_by := auth.uid();
      new.approved_at := now();
    elsif old.status = 'awaiting_confirmation'
       and new.status = 'confirmed'
       and (to_jsonb(new) - array['status', 'confirmed_by', 'confirmed_at']) is not distinct from
           (to_jsonb(old) - array['status', 'confirmed_by', 'confirmed_at']) then
      new.confirmed_by := auth.uid();
      new.confirmed_at := now();
    else
      raise exception 'Payment must be verified before approval; only sent products can be confirmed';
    end if;
  else
    raise exception 'This account cannot update delivery requests';
  end if;
  return new;
end;
$$;

create or replace function public.notify_farmer_delivery_request_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.payment_status = 'submitted' and old.payment_status is distinct from new.payment_status then
    insert into public.notifications (user_id, title, body, type)
    select user_id, 'Storage payment submitted',
      new.farmer_name || ' submitted payment details for ' || new.crop ||
        ' (' || new.net_weight_kg::text || ' kg). Verify the payment before approval.',
      'info'
    from public.profiles
    where role = 'admin';
  end if;

  if new.payment_status = 'verified' and old.payment_status is distinct from new.payment_status then
    insert into public.notifications (user_id, title, body, type)
    values (new.farmer_user_id, 'Storage payment verified',
      'Your storage payment for ' || new.crop || ' was verified. The administrator can now approve your request.',
      'info');
  end if;

  if new.payment_status = 'rejected' and old.payment_status is distinct from new.payment_status then
    insert into public.notifications (user_id, title, body, type)
    values (new.farmer_user_id, 'Storage payment needs attention',
      'Your storage payment for ' || new.crop || ' was not verified. Review the reference and submit payment details again.',
      'warning');
  end if;

  if new.status = 'approved_awaiting_delivery' and old.status is distinct from new.status then
    insert into public.notifications (user_id, title, body, type)
    values (
      new.farmer_user_id,
      'Storage request approved',
      'Your request for ' || new.crop || ' (' || new.net_weight_kg::text ||
        ' kg) is approved. You can now send the product.',
      'info'
    );
  end if;

  if new.status = 'awaiting_confirmation' and old.status is distinct from new.status then
    insert into public.notifications (user_id, title, body, type)
    select user_id, 'Product awaiting confirmation',
      new.farmer_name || ' marked ' || new.crop || ' (' ||
        new.net_weight_kg::text || ' kg) as sent. Confirm receipt when it arrives.',
      'info'
    from public.profiles
    where role = 'admin';
  end if;

  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    insert into public.notifications (user_id, title, body, type)
    values (
      new.farmer_user_id,
      'Delivery confirmed',
      'Your ' || new.crop || ' delivery (' || new.net_weight_kg::text ||
        ' kg) has been confirmed by the cooperative.',
      'info'
    );
  end if;
  return new;
end;
$$;

create or replace function public.notify_admin_farmer_delivery_request()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.notifications (user_id, title, body, type)
  select user_id, 'New product storage request',
    new.farmer_name || ' requested storage for ' || new.crop || ' (' ||
      new.net_weight_kg::text || ' kg). Estimated fee: RWF ' ||
      new.storage_fee_amount::text || '.',
    'info'
  from public.profiles
  where role = 'admin';
  return new;
end;
$$;

create or replace function public.set_storage_fee_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists prepare_farmer_delivery_request on public.farmer_delivery_requests;
create trigger prepare_farmer_delivery_request
before insert on public.farmer_delivery_requests
for each row execute function public.prepare_farmer_delivery_request();

drop trigger if exists handle_farmer_delivery_request_update on public.farmer_delivery_requests;
create trigger handle_farmer_delivery_request_update
before update on public.farmer_delivery_requests
for each row execute function public.handle_farmer_delivery_request_update();

drop trigger if exists notify_farmer_delivery_request_update on public.farmer_delivery_requests;
create trigger notify_farmer_delivery_request_update
after update on public.farmer_delivery_requests
for each row execute function public.notify_farmer_delivery_request_update();

drop trigger if exists notify_admin_farmer_delivery_request on public.farmer_delivery_requests;
create trigger notify_admin_farmer_delivery_request
after insert on public.farmer_delivery_requests
for each row execute function public.notify_admin_farmer_delivery_request();

drop trigger if exists set_storage_fee_updated_at on public.storage_fee_settings;
create trigger set_storage_fee_updated_at
before insert or update on public.storage_fee_settings
for each row execute function public.set_storage_fee_updated_at();

alter table public.storage_fee_settings enable row level security;
alter table public.farmer_delivery_requests enable row level security;

drop policy if exists storage_fee_settings_read on public.storage_fee_settings;
create policy storage_fee_settings_read
on public.storage_fee_settings for select to authenticated
using (true);

drop policy if exists storage_fee_settings_admin_write on public.storage_fee_settings;
create policy storage_fee_settings_admin_write
on public.storage_fee_settings for all to authenticated
using (public.current_user_has_role(array['admin']))
with check (public.current_user_has_role(array['admin']));

drop policy if exists farmer_delivery_requests_read on public.farmer_delivery_requests;
create policy farmer_delivery_requests_read
on public.farmer_delivery_requests for select to authenticated
using (
  farmer_user_id = auth.uid()
  or public.current_user_has_role(array['admin'])
);

drop policy if exists farmer_delivery_requests_insert on public.farmer_delivery_requests;
create policy farmer_delivery_requests_insert
on public.farmer_delivery_requests for insert to authenticated
with check (
  farmer_user_id = auth.uid()
  and public.current_user_has_role(array['farmer'])
);

drop policy if exists farmer_delivery_requests_farmer_payment on public.farmer_delivery_requests;
create policy farmer_delivery_requests_farmer_payment
on public.farmer_delivery_requests for update to authenticated
using (
  farmer_user_id = auth.uid()
  and public.current_user_has_role(array['farmer'])
  and status = 'awaiting_approval'
  and payment_status in ('unpaid', 'rejected')
)
with check (
  farmer_user_id = auth.uid()
  and public.current_user_has_role(array['farmer'])
  and status = 'awaiting_approval'
  and payment_status = 'submitted'
);

drop policy if exists farmer_delivery_requests_farmer_send on public.farmer_delivery_requests;
create policy farmer_delivery_requests_farmer_send
on public.farmer_delivery_requests for update to authenticated
using (
  farmer_user_id = auth.uid()
  and public.current_user_has_role(array['farmer'])
  and status = 'approved_awaiting_delivery'
)
with check (
  farmer_user_id = auth.uid()
  and public.current_user_has_role(array['farmer'])
  and status = 'awaiting_confirmation'
);

drop policy if exists farmer_delivery_requests_staff_update on public.farmer_delivery_requests;
create policy farmer_delivery_requests_staff_update
on public.farmer_delivery_requests for update to authenticated
using (public.current_user_has_role(array['admin']))
with check (public.current_user_has_role(array['admin']));

drop policy if exists notifications_read_own on public.notifications;
create policy notifications_read_own
on public.notifications for select to authenticated
using (user_id = auth.uid());

revoke all on public.storage_fee_settings from anon, authenticated;
grant select on public.storage_fee_settings to authenticated;
grant insert, update on public.storage_fee_settings to authenticated;

revoke all on public.farmer_delivery_requests from anon, authenticated;
grant select on public.farmer_delivery_requests to authenticated;
grant insert (
  crop, variety, collection_centre, gross_weight_kg,
  container_weight_kg, delivery_date
) on public.farmer_delivery_requests to authenticated;
grant update (
  status, payment_method, payment_reference, payment_status
) on public.farmer_delivery_requests to authenticated;

revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;

revoke all on function public.current_user_has_role(text[]) from public, anon;
grant execute on function public.current_user_has_role(text[]) to authenticated;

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
create unique index if not exists farmer_delivery_requests_payment_reference_idx
  on public.farmer_delivery_requests(payment_reference)
  where payment_reference is not null;
create index if not exists farmer_delivery_requests_farmer_date_idx
  on public.farmer_delivery_requests(farmer_user_id, created_at desc);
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
