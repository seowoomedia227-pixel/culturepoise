// 개인정보 안내 (PRD 7번 ② 기준)
import type { Metadata } from "next";

export const metadata: Metadata = { title: "개인정보 안내" };

const SECTIONS = [
  {
    title: "수집하지 않는 정보",
    items: [
      "컬처포이즈 앱은 방문자의 이름, 연락처, 로그인 정보를 따로 수집하거나 저장하지 않습니다.",
      "회원가입 없이 이용할 수 있습니다.",
      "AI에게 보낸 질문 원문은 앱의 기록이나 데이터베이스에 저장하지 않습니다.",
      "‘답변이 틀렸어요’ 평가는 질문 내용 없이 분야별 건수로만 집계합니다.",
    ],
  },
  {
    title: "외부 서비스에서의 처리",
    items: [
      "AI 상담 질문은 답변을 만들기 위해 AI API 제공업체(OpenAI)로 전달되어 처리되며, 해당 업체와 앱을 운영하는 호스팅 서비스에서 일정 기간 보관될 수 있습니다.",
    ],
  },
  {
    title: "이용 시 부탁드리는 점",
    items: ["질문에 이름·연락처 등 개인정보는 입력하지 마세요."],
  },
  {
    title: "기기에 저장되는 정보",
    items: ["하루 질문 횟수를 세기 위해, 이용 중인 브라우저에 날짜와 횟수만 저장합니다. 이 정보로 방문자를 식별하지 않습니다."],
  },
];

export default function PrivacyPage() {
  return (
    <article>
      <p className="kicker">Privacy</p>
      <h1 className="mt-4 font-serif text-[2rem] font-bold tracking-tight text-navy">개인정보 안내</h1>
      <div className="mt-8 border-t border-ink/80">
        {SECTIONS.map((section, i) => (
          <section key={section.title} className="grid gap-2 border-b border-rule py-6 sm:grid-cols-[10rem_1fr] sm:gap-6">
            <h2 className="font-serif text-base font-bold text-ink">
              <span className="mr-2 text-sm text-clay-deep tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {section.title}
            </h2>
            <ul className="space-y-2 text-[15px] leading-[1.8] text-muted">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
