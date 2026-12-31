create extension if not exists pgcrypto with schema extensions;

-- رمزها به‌صورت هش در جدولی جدا که برای عموم بسته است
create table if not exists public.user_secrets (
  name_key text primary key,
  user_code text not null unique,
  pass_hash text not null
);
alter table public.user_secrets enable row level security;
revoke all on public.user_secrets from anon, authenticated;

create or replace function public.register_user(p_name text, p_phone text, p_pass text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare k text := lower(trim(p_name));
begin
  if length(k) < 3 or length(p_pass) < 8 or p_phone !~ '^09[0-9]{9}$' then
    raise exception 'invalid input';
  end if;
  if exists (select 1 from users where lower(trim(name)) = k or lower(trim(full_name)) = k) then
    return 'taken';
  end if;
  insert into user_secrets values (k, p_code, crypt(p_pass, gen_salt('bf')));
  insert into users (full_name, name, contact, user_code) values (trim(p_name), trim(p_name), p_phone, p_code);
  return 'ok';
exception when unique_violation then
  return 'taken';
end $$;

create or replace function public.login_user(p_name text, p_pass text)
returns table (full_name text, name text, contact text, user_code text)
language sql security definer set search_path = public, extensions as $$
  select u.full_name, u.name, u.contact, u.user_code
  from user_secrets s join users u on u.user_code = s.user_code
  where s.name_key = lower(trim(p_name)) and s.pass_hash = crypt(p_pass, s.pass_hash);
$$;

grant execute on function public.register_user(text, text, text, text) to anon;
grant execute on function public.login_user(text, text) to anon;
