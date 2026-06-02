create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  provider text not null default 'email',
  welcome_sent boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  last_login_at timestamptz,
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists profiles_provider_idx on public.profiles(provider);
create index if not exists profiles_created_at_idx on public.profiles(created_at);
create index if not exists profiles_last_login_at_idx on public.profiles(last_login_at);
create index if not exists profiles_welcome_sent_idx on public.profiles(welcome_sent);

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

drop policy if exists "Users can view own profile" on public.profiles;

create policy "Users can view own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    email,
    name,
    provider,
    created_at,
    last_login_at
  )
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'display_name'
    ),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    coalesce(new.created_at, timezone('utc'::text, now())),
    new.last_sign_in_at
  )
  on conflict (id) do update set
    email = excluded.email,
    name = coalesce(public.profiles.name, excluded.name),
    provider = coalesce(excluded.provider, public.profiles.provider),
    updated_at = timezone('utc'::text, now());

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

revoke all on schema private from public;
revoke all on all functions in schema private from public;
