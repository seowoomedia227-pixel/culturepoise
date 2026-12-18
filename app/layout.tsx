import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Noto_Serif_KR } from "next/font/google";
import { Logo } from "@/components/Logo";
import { ContactBar } from "@/components/ContactBar";
import "./globals.css";

// 제목용 명조 글꼴 (한글 글자는 화면에 필요한 만큼만 나눠 내려받는다)
const notoSerifKr = Noto_Serif_KR({
  weight: ["500", "700"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-noto-serif-kr",
});

export const metadata: Metadata = {
  title: { default: "컬처포이즈", template: "%s | 컬처포이즈" },
  description: "사람과 지역의 이야기를 발견하고, 교육과 출판, 콘텐츠로 연결하는 컬처포이즈를 소개합니다.",
};

export const viewport: Viewport = {
  themeColor: "#faf7f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSerifKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
          {/* 맨 위 얇은 네 가지 색 띠 (명함 로고 색) */}
          <div className="grid h-[3px] grid-cols-4" aria-hidden>
            <span className="bg-navy" />
            <span className="bg-mustard" />
            <span className="bg-forest" />
            <span className="bg-clay" />
          </div>
          <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-6">
            <Logo />
            <span className="text-[10px] tracking-[0.22em] text-muted">CULTURE POISE</span>
          </div>
        </header>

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
      </body>
    </html>
  );
}
