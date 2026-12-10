create table public.villa_stock(sku text primary key,qty int not null default 50 check(qty>=0),threshold int not null default 20 check(threshold>=0),alerted boolean default false);
insert into public.villa_stock(sku) select unnest(array['Base/Classic','Base/Thin Crust','Base/Thick Crust','Base/Cheese Stuffed','Base/Whole Wheat','Sauce/Tomato','Sauce/BBQ','Sauce/Garlic','Sauce/Spicy Tomato','Sauce/White Sauce','Cheese/Mozzarella','Cheese/Cheddar','Cheese/Parmesan','Cheese/Cheese Blend','Cheese/Vegan Cheese','Veg/Onion','Veg/Mushroom','Veg/Bell Pepper','Veg/Sweet Corn','Veg/Tomato','Veg/Olives','Veg/Jalapeno']);
create table public.villa_sales(id text primary key,owner uuid not null,created timestamptz default now(),items jsonb not null,needs jsonb not null,amount int not null check(amount>0),payment text unique,stage text default 'Pending' not null check(stage in ('Pending','Order Received','In Kitchen','Sent to Delivery')));
alter table public.villa_stock enable row level security;
alter table public.villa_sales enable row level security;
revoke all on public.villa_stock,public.villa_sales from anon,authenticated;
grant all on public.villa_stock,public.villa_sales to service_role;
grant select,update(qty,threshold) on public.villa_stock to authenticated;
grant select,update(stage) on public.villa_sales to authenticated;
create policy staff_stock on public.villa_stock for all to authenticated using(auth.jwt()->'app_metadata'->>'pizza_role'='admin');
create policy read_sales on public.villa_sales for select to authenticated using(owner=auth.uid() or auth.jwt()->'app_metadata'->>'pizza_role'='admin');
create policy staff_sales on public.villa_sales for update to authenticated using(payment is not null and auth.jwt()->'app_metadata'->>'pizza_role'='admin') with check(payment is not null and stage!='Pending');
create function public.villa_rearm() returns trigger language plpgsql set search_path='' as $$begin if new.qty>=new.threshold then new.alerted=false;end if;return new;end$$;
create trigger villa_rearm before update on public.villa_stock for each row execute function public.villa_rearm();
create function public.villa_confirm(oid text,pid text) returns void language plpgsql set search_path='' as $$
declare r public.villa_sales; i record;
begin
select * into strict r from public.villa_sales where id=oid for update;
if r.payment=pid then return;end if;
if r.payment is not null or pid is null then raise exception 'Payment conflict';end if;
for i in select * from jsonb_each_text(r.needs) order by key loop
update public.villa_stock set qty=qty-i.value::int where sku=i.key and qty>=i.value::int and i.value::int>0;
if not found then raise exception 'Stock unavailable';end if;
end loop;
update public.villa_sales set payment=pid,stage='Order Received' where id=oid;
end$$;
revoke execute on function public.villa_confirm(text,text) from public,anon,authenticated;
grant execute on function public.villa_confirm(text,text) to service_role;
