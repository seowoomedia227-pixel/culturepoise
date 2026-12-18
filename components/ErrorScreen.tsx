"use client";
// 화면을 불러오지 못했을 때의 안내. 오류가 나도 연락은 할 수 있게 연락 버튼을 함께 보여 준다.
import { ContactButtons } from "@/components/ContactButtons";

export function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <section role="alert" className="space-y-5 py-10">
      <h1 className="font-serif text-2xl font-bold text-navy">화면을 불러오지 못했어요</h1>
      <p className="text-[15px] leading-relaxed text-muted">
        잠시 뒤 다시 시도해 주세요. 급한 문의는 아래 연락처로 바로 하실 수 있어요.
      </p>
      <button type="button" onClick={() => retry()} className="bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
        다시 시도
      </button>
      <ContactButtons />
    </section>
  );
}
