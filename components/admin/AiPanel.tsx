// 관리자 'AI 상담' 화면 내용: 설정, 테스트 질문, 답변 평가 통계
import type { ReactNode } from "react";
import { saveSettings } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextInput } from "@/components/admin/Fields";
import { TestQuestion } from "@/components/admin/TestQuestion";
import { inputClass, labelClass } from "@/components/admin/styles";
import type { FeedbackSummary } from "@/lib/admin/feedback";
import type { SettingsInput } from "@/lib/admin/validate";
import { FIELD_NAMES } from "@/lib/site";

export function AiPanel({
  settings,
  usedToday,
  feedback,
}: {
  settings: SettingsInput;
  usedToday: number;
  feedback: FeedbackSummary[];
}) {
  return (
    <div className="space-y-12">
      <Section title="AI 상담 설정">
        <p className="mb-4 text-sm text-muted">
          지금 <strong className="text-ink">{settings.ai_enabled ? "켜짐" : "꺼짐"}</strong> · 오늘 질문{" "}
          <strong className="text-ink">{usedToday.toLocaleString("ko-KR")}</strong>번 / 하루{" "}
          {settings.daily_total_limit.toLocaleString("ko-KR")}번
        </p>
        <ActionForm action={saveSettings}>
          <label className="block">
            <span className={labelClass}>AI 상담</span>
            <select name="ai_enabled" defaultValue={settings.ai_enabled ? "on" : "off"} className={inputClass}>
              <option value="on">켜기</option>
              <option value="off">끄기 (방문자에게 이용 불가 안내와 연락처가 보임)</option>
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              name="per_browser_daily_limit"
              label="브라우저당 하루 질문 수"
              type="number"
              required
              defaultValue={settings.per_browser_daily_limit}
            />
            <TextInput
              name="daily_total_limit"
              label="앱 전체 하루 질문 수"
              type="number"
              required
              defaultValue={settings.daily_total_limit}
            />
          </div>
          <p className="text-xs leading-relaxed text-muted">
            한국 시간 자정에 새로 세요. 앱 전체 질문 수를 늘리면 OpenAI 비용도 함께 늘어요.
          </p>
        </ActionForm>
      </Section>

      <Section title="테스트 질문">
        <p className="mb-4 text-sm leading-relaxed text-muted">
          방문자에게 보일 답변을 미리 확인해요. AI 상담이 꺼져 있어도 쓸 수 있고 하루 질문 수에는 들어가지 않지만, OpenAI
          비용은 똑같이 들어요.
        </p>
        <TestQuestion />
      </Section>

      <Section title="답변 평가 통계">
        <p className="mb-4 text-sm leading-relaxed text-muted">
          방문자가 &lsquo;답변이 틀렸어요&rsquo;를 누른 횟수예요. 많은 분야는 프로그램과 이력 자료를 보완해 주세요.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/80 text-left text-xs text-muted">
              <th scope="col" className="py-2 font-semibold">
                분야
              </th>
              {["오늘", "최근 7일", "최근 30일"].map((label) => (
                <th key={label} scope="col" className="w-18 py-2 text-right font-semibold">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {feedback.map((row) => (
              <tr key={row.key} className="border-b border-rule tabular-nums">
                <th scope="row" className="py-3 pr-2 text-left font-semibold text-ink">
                  {FIELD_NAMES[row.key]}
                </th>
                <td className="text-right">{row.today}</td>
                <td className="text-right">{row.week}</td>
                <td className="text-right">{row.month}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 border-b border-rule pb-2 font-serif text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}
