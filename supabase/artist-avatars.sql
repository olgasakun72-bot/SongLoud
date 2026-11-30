-- Apply after schema.sql to an existing or fresh project.
alter table public.artists add column if not exists avatar_url text, add column if not exists avatar_source text;
alter table public.artists add constraint artist_avatar_source_check check (avatar_source is null or avatar_source in ('manual','deezer','itunes','placeholder'));
