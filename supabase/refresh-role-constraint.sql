-- Applied as songloud_refresh_role_constraint.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('user','admin','creator','moderator','verified_artist','chord_master','vip','legend','beta_tester','sound_producer','clown','troll'));
