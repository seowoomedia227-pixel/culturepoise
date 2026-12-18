// 분야별 자주 묻는 질문: 자료 창고(site_content)의 'faq_분야' 글에서 한 줄에 하나씩 읽는다.
// 빈 줄과 너무 긴 질문은 빼고, 화면이 길어지지 않게 5개까지만 쓴다.
import { MAX_QUESTION_LENGTH } from "@/lib/ai/types";
import type { FieldKey } from "@/lib/site";

const MAX_FAQ = 5;

export function faqOf(content: Record<string, string>, field: FieldKey): string[] {
  const lines = (content[`faq_${field}`] ?? "").split("\n").map((line) => line.trim());
  return [...new Set(lines)].filter((line) => line && line.length <= MAX_QUESTION_LENGTH).slice(0, MAX_FAQ);
}
