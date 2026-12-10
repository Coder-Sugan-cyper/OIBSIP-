create table public.pv_orders(id uuid primary key default gen_random_uuid(),owner uuid not null,items jsonb not null,total integer not null,status text default 'pending',created timestamptz default now());
alter table public.pv_orders enable row level security;
revoke all on public.pv_orders from anon,authenticated;
grant select on public.pv_orders to authenticated;
grant all on public.pv_orders to service_role;
create policy read_orders on public.pv_orders for select to authenticated using(owner=auth.uid() or auth.jwt()->'app_metadata'->>'pizza_role'='admin');
