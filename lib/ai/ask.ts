// AI에게 질문하기: 공개 자료 조회 → 개인정보 가리기 → OpenAI 호출 → 답변 검사.
// 질문 원문은 저장하지 않고 로그에도 남기지 않는다.
import "server-only";
import OpenAI from "openai";
import { readFieldDetail } from "@/lib/data/public";
import { checkAnswer } from "@/lib/ai/check";
import { maskPersonalInfo } from "@/lib/ai/privacy";
import { ANSWER_SCHEMA, INSTRUCTIONS, buildContext } from "@/lib/ai/prompt";
import type { AskAnswer } from "@/lib/ai/types";
import type { FieldKey } from "@/lib/site";

// 모델은 대표 승인 없이 바꾸지 않는다 (PRD 7번 ⑤)
const MODEL = "gpt-6-luna";

export async function askAI(fieldKey: FieldKey, question: string): Promise<AskAnswer> {
  // 캐시를 거치지 않고 지금 등록된 공개 자료를 읽는다
  const detail = await readFieldDetail(fieldKey);
  if (!detail) throw new Error("분야 자료가 없습니다.");
  const { text, masked } = maskPersonalInfo(question);

  const client = new OpenAI({ timeout: 20_000, maxRetries: 1, logLevel: "off" });
  const response = await client.responses.create({
    model: MODEL,
    store: false, // 답변 기록을 OpenAI에 따로 저장하지 않는다
    reasoning: { effort: "none" }, // 추론을 꺼 비용을 줄인다
    max_output_tokens: 600,
    instructions: `${INSTRUCTIONS}\n\n[참고 자료]\n${buildContext(detail)}`,
    input: text,
    text: { format: { type: "json_schema", name: "visitor_answer", strict: true, schema: ANSWER_SCHEMA } },
  });

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(response.output_text);
  } catch {
    // 답변이 중간에 끊겼거나 거절된 경우: 검사 단계에서 연락처 안내로 바뀐다
  }
  return { ...checkAnswer(parsed, detail), privacyNotice: masked };
}
