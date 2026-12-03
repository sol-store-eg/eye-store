-- EYE product page fields
-- Run this once in Supabase SQL Editor for the sol-store project.
alter table public.products
  add column if not exists old_price numeric,
  add column if not exists delivery_text text,
  add column if not exists badge text;

comment on column public.products.old_price is 'Optional previous price shown as a discount reference';
comment on column public.products.delivery_text is 'Optional delivery estimate displayed on product detail';
comment on column public.products.badge is 'Optional product badge such as new, best seller, or special offer';
