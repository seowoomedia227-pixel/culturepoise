// 개인정보 안내 (PRD 7번 ② 기준)
import type { Metadata } from "next";

export const metadata: Metadata = { title: "개인정보 안내" };

export default function PrivacyPage() {
  return (
    <article className="space-y-5 rounded-2xl bg-white p-6 text-[15px] leading-relaxed text-zinc-700 shadow-sm">
      <h1 className="text-2xl font-bold text-[#1f2a5c]">개인정보 안내</h1>

      <section>
        <h2 className="font-bold text-zinc-800">수집하지 않는 정보</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>컬처포이즈 앱은 방문자의 이름, 연락처, 로그인 정보를 따로 수집하거나 저장하지 않습니다.</li>
          <li>회원가입 없이 이용할 수 있습니다.</li>
          <li>AI에게 보낸 질문 원문은 앱의 기록이나 데이터베이스에 저장하지 않습니다.</li>
          <li>&lsquo;답변이 틀렸어요&rsquo; 평가는 질문 내용 없이 분야별 건수로만 집계합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-bold text-zinc-800">외부 서비스에서의 처리</h2>
        <p className="mt-2">
          AI 상담 질문은 답변을 만들기 위해 AI API 제공업체(Anthropic)로 전달되어 처리되며, 해당 업체와 앱을 운영하는
          호스팅 서비스에서 일정 기간 보관될 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-zinc-800">이용 시 부탁드리는 점</h2>
        <p className="mt-2">질문에 이름·연락처 등 개인정보는 입력하지 마세요.</p>
      </section>

      <section>
        <h2 className="font-bold text-zinc-800">기기에 저장되는 정보</h2>
        <p className="mt-2">
          하루 질문 횟수를 세기 위해, 이용 중인 브라우저에 날짜와 횟수만 저장합니다. 이 정보로 방문자를 식별하지
          않습니다.
        </p>
      </section>
    </article>
  );
}
