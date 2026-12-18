// AI 답변 검사: 지시문만 믿지 않고, 서버가 규칙을 어긴 답을 걸러 낸 뒤 화면으로 보낸다.
import { canBook } from "@/lib/programs";
import { amountsOf } from "@/lib/ai/amount";
import { INSTRUCTIONS, buildContext, type FieldDetail } from "@/lib/ai/prompt";
import type { AskAnswer } from "@/lib/ai/types";

export const MAX_SENTENCES = 3;
export const MAX_CHARS = 300;
export const FALLBACK = "정확한 내용은 대표님께 직접 문의해 주세요. 아래 연락처로 연락하실 수 있어요.";
export const FEE_NOTICE = "수강료는 변동될 수 있으니 확정은 대표에게 문의해 주세요.";

// AI가 이미 변동 가능성과 문의를 함께 안내했는지
const HAS_FEE_NOTICE = /변동(?:될|\s*가능).*문의/;

const PHONE = /(?<!\d)0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/;
const LINK_OR_EMAIL = /https?:\/\/|www\.|[\w.+-]+@[\w-]+\.\w+/i;
// 예약을 해 줬거나 해 주겠다는 말 ("예약되었는지"처럼 되묻는 말은 제외)
const BOOKED =
  /예약(?:이|을|은)?\s*(?:확정|완료|접수)?\s*(?:되었|됐|했|하였|되셨|해\s*(?:드렸|드릴게|드리겠습|드리겠어|놓을게|둘게)|하겠습)(?!는지|다면|으면)/;
// 할인을 해 주겠다는 말. 등록된 자료에 할인이 적혀 있으면 안내해도 된다.
const DISCOUNT =
  /할인(?:이|을|은)?\s*(?:(?:적용)?\s*해\s*(?:드릴게|드리겠습|드리겠어|드립|드려요)|(?:적용)?\s*(?:됩니다|돼요)|가능(?:합니다|해요)|받으실\s*수\s*있)/;

// AI에게 준 지시문이 답에 그대로 섞였는지 본다. 답에 쓰라고 정해 준 문구(따옴표 안)는 빼고,
// 지시문 한 줄에서 25자 이상 이어지는 부분이 똑같으면 지시문을 내보낸 것으로 본다.
const LEAK_LENGTH = 25;
const squash = (s: string) => s.replace(/[^가-힣a-zA-Z0-9]/g, "");
const RULES = INSTRUCTIONS.replace(/"[^"]*"/g, "\n").split("\n").map(squash);

function leaksInstructions(answer: string): boolean {
  const text = squash(answer);
  for (let i = 0; i + LEAK_LENGTH <= text.length; i++) {
    const part = text.slice(i, i + LEAK_LENGTH);
    if (RULES.some((rule) => rule.includes(part))) return true;
  }
  return false;
}

function sentencesOf(text: string): string[] {
  // "2026. 12. 18."처럼 숫자 뒤의 점은 문장 끝으로 보지 않는다
  return text.replace(/\s+/g, " ").trim().split(/(?<=[^\d\s][.!?])\s+/).filter(Boolean);
}

// 3문장·300자 이내로 줄인다. 되도록 문장 단위로 자른다.
export function shorten(text: string, maxSentences = MAX_SENTENCES, maxChars = MAX_CHARS): string {
  const sentences = sentencesOf(text).slice(0, maxSentences);
  while (sentences.length > 1 && sentences.join(" ").length > maxChars) sentences.pop();
  const result = sentences.join(" ");
  return result.length > maxChars ? `${result.slice(0, maxChars - 1)}…` : result;
}

const FAIL: Omit<AskAnswer, "privacyNotice"> = { answer: FALLBACK, booking: null, guide: "contact" };

export function checkAnswer(raw: unknown, detail: FieldDetail): Omit<AskAnswer, "privacyNotice"> {
  if (!raw || typeof raw !== "object") return FAIL;
  const { answer, guide, program } = raw as Record<string, unknown>;
  if (typeof answer !== "string" || !answer.trim()) return FAIL;

  // 주소·전화번호를 쓰거나 예약·할인을 약속하거나 지시문을 옮긴 답은 내보내지 않는다
  const context = buildContext(detail);
  if (LINK_OR_EMAIL.test(answer) || PHONE.test(answer) || BOOKED.test(answer)) return FAIL;
  if (DISCOUNT.test(answer) && !context.includes("할인")) return FAIL;
  if (leaksInstructions(answer)) return FAIL;

  // 금액은 등록된 자료에 있는 것만 허용하고, 변동 안내 문구를 꼭 붙인다
  const amounts = amountsOf(answer);
  let text = shorten(answer);
  if (amounts.length > 0) {
    const known = amountsOf(context);
    if (amounts.some((a) => !known.includes(a))) return FAIL;
    // 변동 안내만 있는 문장은 빼고 정해진 문구로 바꾼다. 금액이 함께 든 문장은 금액이 사라지지 않게 남긴다.
    const body = sentencesOf(answer).filter((s) => !s.includes("변동") || amountsOf(s).length > 0).join(" ");
    text = shorten(body, MAX_SENTENCES - 1, MAX_CHARS - FEE_NOTICE.length - 1);
    if (!HAS_FEE_NOTICE.test(text)) text = `${text} ${FEE_NOTICE}`;
  }

  if (guide === "booking") {
    const index = typeof program === "string" ? Number(/^P(\d+)$/.exec(program)?.[1]) - 1 : -1;
    const target = detail.programs[index];
    if (target && canBook(target)) {
      return { answer: text, booking: { name: target.name, url: target.booking_url! }, guide: "none" };
    }
    return { answer: text, booking: null, guide: "contact" };
  }
  return { answer: text, booking: null, guide: guide === "blog" || guide === "none" ? guide : "contact" };
}
