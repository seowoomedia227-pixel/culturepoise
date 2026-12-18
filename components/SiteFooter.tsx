// 방문자 화면 꼬리: 컬처포이즈 소개 한 줄, 개인정보 안내 링크, 맨 아래 고정 연락 버튼.
// PRD의 "모든 화면에서 연락·개인정보 안내"를 지키기 위해 방문자 화면과 404 화면이 함께 쓴다.
import Link from "next/link";
import { ContactBar } from "@/components/ContactBar";

export function SiteFooter() {
  return (
    <>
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
