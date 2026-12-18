-- 컬처포이즈 앱 자료 창고 기본 구조
-- 원칙: 방문자(anon)는 '방문자 공개' 자료만 읽는다. 관리자 전용 자료와 설정·통계는 관리자(admins 표에 등록된 계정)만 다룬다.
-- 확장 대비: 모든 콘텐츠 표가 field_key(분야)와 visibility(공개등급)를 같은 규칙으로 가지므로,
-- 나중에 예약·DIY 키트·출판 콘텐츠 표도 같은 방식으로 덧붙일 수 있다. (이번에는 만들지 않는다)

-- 관리자 목록: 대표 1명만 등록한다. 로그인한 계정이라도 여기에 없으면 관리자가 아니다.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- 지금 로그인한 계정이 관리자인지 확인하는 함수
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "관리자는 관리자 목록을 볼 수 있다" on public.admins
  for select to authenticated using ((select public.is_admin()));

-- 활동 분야 4개 (고정)
create table public.fields (
  key text primary key check (key in ('publishing', 'craft', 'local', 'ai')),
  name text not null,
  summary text not null,
  intro text not null default '',
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.fields enable row level security;
create policy "누구나 분야를 볼 수 있다" on public.fields
  for select to anon, authenticated using (true);
create policy "관리자는 분야 소개를 고칠 수 있다" on public.fields
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- 공개등급: public(방문자 공개) / admin(관리자 전용)
-- 운영 상태: active(운영 중) / planned(개발 예정)

-- 프로그램
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  field_key text not null references public.fields (key),
  name text not null,
  description text not null default '',
  target text,            -- 대상
  capacity text,          -- 인원
  duration text,          -- 소요 시간
  fee text,               -- 수강료
  status text not null default 'planned' check (status in ('active', 'planned')),
  visibility text not null default 'admin' check (visibility in ('public', 'admin')),
  booking_url text check (booking_url is null or booking_url ~ '^https://'),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.programs enable row level security;

-- 이력·저서
create table public.records (
  id uuid primary key default gen_random_uuid(),
  field_key text not null references public.fields (key),
  title text not null,
  detail text not null default '',
  visibility text not null default 'admin' check (visibility in ('public', 'admin')),
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.records enable row level security;

-- 소개 문구 등 사이트 공통 글
create table public.site_content (
  key text primary key,
  value text not null default '',
  visibility text not null default 'admin' check (visibility in ('public', 'admin')),
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

-- 콘텐츠 표 3개에 같은 접근 규칙을 건다
do $$
declare t text;
begin
  foreach t in array array['programs', 'records', 'site_content'] loop
    execute format(
      'create policy "방문자는 공개 자료만 볼 수 있다" on public.%I for select to anon, authenticated using (visibility = ''public'' or (select public.is_admin()))', t);
    execute format(
      'create policy "관리자는 자료를 추가할 수 있다" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format(
      'create policy "관리자는 자료를 고칠 수 있다" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format(
      'create policy "관리자는 자료를 지울 수 있다" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- 수정 시각 자동 기록
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger fields_touch before update on public.fields for each row execute function public.touch_updated_at();
create trigger programs_touch before update on public.programs for each row execute function public.touch_updated_at();
create trigger records_touch before update on public.records for each row execute function public.touch_updated_at();
create trigger site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();

-- AI 상담 설정 (한 줄만 존재)
create table public.settings (
  id int primary key default 1 check (id = 1),
  ai_enabled boolean not null default true,
  per_browser_daily_limit int not null default 20 check (per_browser_daily_limit between 0 and 1000),
  daily_total_limit int not null default 100 check (daily_total_limit between 0 and 100000),
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
create policy "관리자는 설정을 볼 수 있다" on public.settings
  for select to authenticated using ((select public.is_admin()));
create policy "관리자는 설정을 고칠 수 있다" on public.settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();
insert into public.settings (id) values (1);

-- 앱 전체 하루 질문 수 (한국 시간 날짜 기준). 서버 전용 키로만 다룬다(정책 없음).
create table public.daily_usage (
  day date primary key,
  count int not null default 0
);
alter table public.daily_usage enable row level security;

-- 한도 안이면 1을 더하고 true, 한도를 넘으면 false를 돌려준다 (동시에 여러 질문이 와도 정확하게 센다)
create or replace function public.try_increment_daily_usage(p_day date, p_limit int)
returns boolean
language plpgsql
set search_path = ''
as $$
declare new_count int;
begin
  insert into public.daily_usage (day, count) values (p_day, 1)
  on conflict (day) do update set count = public.daily_usage.count + 1
  where public.daily_usage.count < p_limit
  returning count into new_count;
  return new_count is not null and new_count <= p_limit;
end;
$$;
revoke all on function public.try_increment_daily_usage(date, int) from public, anon, authenticated;

-- '답변이 틀렸어요' 분야별·날짜별 건수 (질문 원문·개인 식별정보 없음)
create table public.feedback_stats (
  field_key text not null references public.fields (key),
  day date not null,
  count int not null default 0,
  primary key (field_key, day)
);
alter table public.feedback_stats enable row level security;
create policy "관리자는 답변 평가 통계를 볼 수 있다" on public.feedback_stats
  for select to authenticated using ((select public.is_admin()));

create or replace function public.increment_feedback(p_field text, p_day date)
returns void
language sql
set search_path = ''
as $$
  insert into public.feedback_stats (field_key, day, count) values (p_field, p_day, 1)
  on conflict (field_key, day) do update set count = public.feedback_stats.count + 1;
$$;
revoke all on function public.increment_feedback(text, date) from public, anon, authenticated;
