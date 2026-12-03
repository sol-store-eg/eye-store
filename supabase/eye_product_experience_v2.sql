alter table public.products
  add column if not exists discount_percent numeric not null default 0,
  add column if not exists delivery_speed text not null default 'normal',
  add column if not exists trust_info text;

alter table public.products
  add constraint products_discount_percent_range
  check (discount_percent >= 0 and discount_percent <= 99);