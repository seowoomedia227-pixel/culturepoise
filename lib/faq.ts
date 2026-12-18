// 분야별 자주 묻는 질문: 자료 창고(site_content)의 'faq_분야' 글에서 한 줄에 하나씩 읽는다.
// 프로그램·이력 이름이 든 질문은 '질문|이름'으로 적고, 그 이름이 공개돼 있을 때만 보여 준다.
// 빈 줄과 너무 긴 질문은 빼고, 화면이 길어지지 않게 5개까지만 쓴다.
import { MAX_QUESTION_LENGTH } from "@/lib/ai/types";
import type { FieldKey } from "@/lib/site";

const MAX_FAQ = 5;

// publicNames: 그 분야에서 방문자에게 공개된 프로그램 이름과 이력 제목
export function faqOf(content: Record<string, string>, field: FieldKey, publicNames: string[]): string[] {
  const questions = (content[`faq_${field}`] ?? "")
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter(([question, name]) => question && question.length <= MAX_QUESTION_LENGTH && (!name || publicNames.includes(name)))
    .map(([question]) => question);
  return [...new Set(questions)].slice(0, MAX_FAQ);
}
