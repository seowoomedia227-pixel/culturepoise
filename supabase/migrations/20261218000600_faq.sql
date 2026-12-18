-- 분야별 자주 묻는 질문 버튼 (PRD 4번). 한 줄에 질문 하나, 분야마다 5개까지 보여 준다.
-- 답은 AI가 등록된 자료로 만들므로 여기에는 질문만 적는다.
insert into public.site_content (key, value, visibility) values
  ('faq_publishing', E'지금까지 어떤 책을 썼나요?\n해외에 수출된 책이 있나요?\n출판 기획은 어떤 일을 하나요?', 'public'),
  ('faq_craft', E'어떤 체험을 할 수 있나요?\n프로그램별 수강료를 알려 주세요\n체험은 얼마나 걸리나요?\n학교나 기관에서도 진행하나요?', 'public'),
  ('faq_local', E'어떤 로컬굿즈를 만들었나요?\n균형발전 큐레이터는 어떤 일을 하나요?\n로컬콘텐츠 기획은 어떤 일인가요?', 'public'),
  ('faq_ai', E'어떤 AI 프로그램이 있나요?\nAI 동화책 쓰기는 어떤 프로그램인가요?\n출판과 공예에 AI를 어떻게 활용하나요?', 'public')
on conflict (key) do nothing;
