-- 로그인 반복 실패 제한 (PRD 7번 ③). 서버 전용 키로만 다룬다(정책 없음).
-- IP 주소는 되돌릴 수 없게 바꾼 값(해시)만 넣고, 하루가 지나면 지운다.
create table public.login_attempts (
  key text primary key,
  count int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.login_attempts enable row level security;

-- 비밀번호를 확인하기 '전에' 시도 1번을 먼저 센다. 그래야 동시에 여러 번 시도해도 한도를 넘지 못한다.
-- 시도해도 되면 0, 잠겨 있으면 남은 초를 돌려준다. 한 시간 동안 시도가 없으면 처음부터 센다.
create or replace function public.begin_login_attempt(p_key text, p_limit int, p_lock_seconds int)
returns int
language plpgsql
set search_path = ''
as $$
declare row public.login_attempts;
begin
  delete from public.login_attempts where updated_at < now() - interval '1 day' and key <> p_key;
  insert into public.login_attempts (key) values (p_key) on conflict (key) do nothing;
  select * into row from public.login_attempts where key = p_key for update;

  if row.locked_until > now() then
    return ceil(extract(epoch from row.locked_until - now()))::int;
  end if;
  if row.locked_until is not null or row.updated_at < now() - interval '1 hour' then
    row.count := 0;
  end if;

  update public.login_attempts
    set count = row.count + 1,
        locked_until = case when row.count + 1 >= p_limit then now() + make_interval(secs => p_lock_seconds) end,
        updated_at = now()
    where key = p_key;
  return 0;
end;
$$;
revoke all on function public.begin_login_attempt(text, int, int) from public, anon, authenticated;
grant execute on function public.begin_login_attempt(text, int, int) to service_role;
