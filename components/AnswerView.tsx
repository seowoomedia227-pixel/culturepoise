// AI 답변 표시: 질문, 답변, 개인정보 안내, 예약·연락·블로그 버튼.
// 방문자 질문창과 관리자 테스트 질문이 함께 써서, 대표가 방문자와 똑같은 모습으로 점검할 수 있다.
import { BlogButton, ContactButtons } from "@/components/ContactButtons";
import type { AskAnswer } from "@/lib/ai/types";

export type AskResult = AskAnswer & { question: string };

export function AnswerView({ result }: { result: AskResult }) {
  return (
    <>
      <p className="text-sm text-muted">질문: {result.question}</p>
      <p className="mt-3 text-[15px] leading-[1.9] text-ink">{result.answer}</p>
      {result.privacyNotice && (
        <p className="mt-3 text-sm text-clay-deep">질문에 있던 개인정보는 지우고 처리했어요. 개인정보는 입력하지 마세요.</p>
      )}
      <div className="mt-4 empty:hidden">
        {result.booking && (
          <a
            href={result.booking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-navy px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            {result.booking.name} 네이버 예약 <span aria-hidden>↗</span>
          </a>
        )}
        {result.guide === "contact" && <ContactButtons />}
        {result.guide === "blog" && <BlogButton />}
      </div>
    </>
  );
}
