-- 프로그램·이력 이름이 든 질문은 '질문|이름'으로 적는다.
-- 그 이름이 방문자에게 공개돼 있을 때만 버튼이 보여, 비공개로 바꾸거나 지운 이름이 화면에 남지 않는다.
update public.site_content
set value = replace(value, 'AI 동화책 쓰기는 어떤 프로그램인가요?', 'AI 동화책 쓰기는 어떤 프로그램인가요?|AI 동화책 쓰기')
where key = 'faq_ai' and position('|AI 동화책 쓰기' in value) = 0;

update public.site_content
set value = replace(value, '균형발전 큐레이터는 어떤 일을 하나요?', '균형발전 큐레이터는 어떤 일을 하나요?|균형발전 큐레이터 활동')
where key = 'faq_local' and position('|균형발전 큐레이터 활동' in value) = 0;
