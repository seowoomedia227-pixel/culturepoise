-- ① '답변이 틀렸어요'는 그날 실제로 답한 질문 수까지만 센다.
--    누가 일부러 계속 눌러도 통계가 질문 수보다 커지지 않는다. (방문자를 구분하는 정보는 모으지 않는다)
create or replace function public.increment_feedback(p_field text, p_day date)
returns void
language plpgsql
set search_path = ''
as $$
declare asked int;
begin
  -- 동시에 여러 번 눌러도 정확하게 세도록 그날의 질문 수 줄을 잠근다
  select count into asked from public.daily_usage where day = p_day for update;
  if coalesce((select sum(count) from public.feedback_stats where day = p_day), 0) >= coalesce(asked, 0) then
    return;
  end if;
  insert into public.feedback_stats (field_key, day, count) values (p_field, p_day, 1)
  on conflict (field_key, day) do update set count = public.feedback_stats.count + 1;
end;
$$;

-- ② 백업 되돌리기를 한 번에 처리한다. 중간에 하나라도 실패하면 아무것도 바뀌지 않는다.
create or replace function public.restore_backup(p_tables jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare t text;
begin
  foreach t in array array['fields', 'site_content', 'settings', 'programs', 'records'] loop
    if jsonb_typeof(p_tables -> t) is distinct from 'array' then
      raise exception '백업에 % 표가 없습니다.', t;
    end if;
  end loop;
  if jsonb_array_length(p_tables -> 'fields') <> 4 or jsonb_array_length(p_tables -> 'settings') <> 1 then
    raise exception '백업의 분야나 설정이 온전하지 않습니다.';
  end if;

  -- 분야와 설정은 고정 항목이라 지우지 않고 덮어쓴다
  insert into public.fields select * from jsonb_populate_recordset(null::public.fields, p_tables -> 'fields')
  on conflict (key) do update set
    name = excluded.name, summary = excluded.summary, intro = excluded.intro, sort_order = excluded.sort_order;
  insert into public.settings select * from jsonb_populate_recordset(null::public.settings, p_tables -> 'settings')
  on conflict (id) do update set
    ai_enabled = excluded.ai_enabled,
    per_browser_daily_limit = excluded.per_browser_daily_limit,
    daily_total_limit = excluded.daily_total_limit;

  -- 나머지는 백업에 있는 그대로 바꿔 넣는다
  delete from public.programs where true;
  insert into public.programs select * from jsonb_populate_recordset(null::public.programs, p_tables -> 'programs');
  delete from public.records where true;
  insert into public.records select * from jsonb_populate_recordset(null::public.records, p_tables -> 'records');
  delete from public.site_content where true;
  insert into public.site_content select * from jsonb_populate_recordset(null::public.site_content, p_tables -> 'site_content');
end;
$$;
revoke all on function public.restore_backup(jsonb) from public, anon, authenticated;
grant execute on function public.restore_backup(jsonb) to service_role;
