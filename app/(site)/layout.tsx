// 방문자 화면 틀: 머리(로고), 본문, 꼬리(개인정보 안내), 하단 고정 연락 버튼
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactBar } from "@/components/ContactBar";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-12 pt-10">{children}</main>

      {/* 하단 고정 연락 버튼에 가리지 않도록 아래쪽 여백을 둔다 */}
      <footer className="mx-auto w-full max-w-2xl px-6 pb-28 pt-2 text-xs text-muted">
        <div className="border-t border-ink/80 pt-6">
          <p className="font-serif text-base font-bold text-navy">컬처포이즈</p>
          <p className="mt-1 leading-relaxed">사람과 지역의 이야기를 교육과 출판, 콘텐츠로 잇습니다.</p>
          <div className="mt-5 flex items-center justify-between border-t border-rule pt-4">
            <p>대표 박향미</p>
            <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
              개인정보 안내
            </Link>
          </div>
        </div>
      </footer>

      <ContactBar />
    </>
  );
}
