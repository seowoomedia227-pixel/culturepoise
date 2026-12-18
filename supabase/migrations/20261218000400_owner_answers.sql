-- 대표가 AI 시험지 채점표에 적어 준 실제 정보를 반영한다 (2026-12-18 확인)
update public.programs set fee = '1인 30,000원 (재료비 포함)'
  where field_key = 'craft' and name = '펄프아트 체험';
update public.programs set duration = '1시간 30분'
  where field_key = 'craft' and name = '백드롭페인팅 체험';
update public.programs
  set status = 'active', description = '공예 체험과 AI 콘텐츠를 연결하는 프로그램으로, 2026년에 시작했습니다.'
  where field_key = 'ai' and name = '공예 체험 + AI 콘텐츠 연결 프로그램';

insert into public.programs (field_key, name, description, status, visibility, sort_order) values
  ('craft', '씨글라스 아트 체험', '씨글라스 아트 공예 체험 프로그램입니다.', 'active', 'public', 3),
  ('craft', '캐릭터 디자인', '캐릭터를 디자인하는 프로그램입니다.', 'active', 'public', 4),
  ('ai', 'AI 동화책 쓰기', 'AI를 활용해 동화책을 쓰는 프로그램입니다.', 'active', 'public', 3);

insert into public.records (field_key, title, detail, visibility, sort_order) values
  ('local', '대전 로컬굿즈 제작', '대전을 주제로 컬러링북, 머그컵, 배지, 키링을 만들었습니다.', 'public', 2);
