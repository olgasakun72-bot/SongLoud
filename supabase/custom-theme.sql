alter table public.profiles add column if not exists custom_theme jsonb not null default '{}'::jsonb;
alter table public.profiles add constraint profile_custom_theme_object check (jsonb_typeof(custom_theme)='object' and octet_length(custom_theme::text)<=16384);
