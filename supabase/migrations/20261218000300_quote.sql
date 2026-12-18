-- 첫 화면 인용문: 대표 소개글의 문장을 그대로 옮긴다. 관리자 화면(소개 문구)에서 고칠 수 있다.
insert into public.site_content (key, value, visibility) values
  ('quote', '책을 쓰고, 공예를 가르치고, 지역의 이야기를 기록하며 그 경험을 새로운 콘텐츠로 만듭니다.', 'public')
on conflict (key) do nothing;
