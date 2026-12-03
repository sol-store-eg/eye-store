alter table public.products
  add column if not exists discount_percent numeric not null default 0,
  add column if not exists delivery_speed text not null default 'normal',
  add column if not exists trust_info text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_discount_percent_range'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_discount_percent_range
      check (discount_percent >= 0 and discount_percent <= 99);
  end if;
end $$;