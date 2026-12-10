create table public.pv_demo(id uuid primary key default gen_random_uuid(),owner uuid default auth.uid() not null,created timestamptz default now(),items jsonb not null check(jsonb_typeof(items)='array' and jsonb_array_length(items)>0),total integer not null check(total>0),status text not null check(status in ('Approved','Declined','Cash on delivery')),stage text default 'Received' not null check(stage in ('Received','Preparing','Out for delivery','Delivered')));
alter table public.pv_demo enable row level security;
revoke all on public.pv_demo from anon,authenticated;
grant select,insert(items,total,status),update(stage) on public.pv_demo to authenticated;
create policy own_demo on public.pv_demo for insert to authenticated with check(owner=auth.uid());
create policy view_demo on public.pv_demo for select to authenticated using(owner=auth.uid() or auth.jwt()->'app_metadata'->>'pizza_role'='admin');
create policy manage_demo on public.pv_demo for update to authenticated using(auth.jwt()->'app_metadata'->>'pizza_role'='admin' and status<>'Declined');
