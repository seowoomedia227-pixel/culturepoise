-- 첫 화면의 '대표 숫자' 띠에 쓸 자료 (대표 소개글에 있는 숫자 그대로)
-- 형식: 한 줄에 "숫자|설명". 관리자 화면에서 고칠 수 있게 소개 문구(site_content)에 둔다.
insert into public.site_content (key, value, visibility) values
  ('highlights', E'30여 권|저서\n13권|공예 도서\n5권|해외 수출', 'public')
on conflict (key) do nothing;
