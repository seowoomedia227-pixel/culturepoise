import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ContactBar } from "@/components/ContactBar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "컬처포이즈", template: "%s | 컬처포이즈" },
  description: "사람과 지역의 이야기를 발견하고, 교육과 출판, 콘텐츠로 연결하는 컬처포이즈를 소개합니다.",
};

export const viewport: Viewport = {
  themeColor: "#1f2a5c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#f4f5f7] text-zinc-800">
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-2xl items-center px-5">
            <Logo />
          </div>
        </header>

        {/* 하단 고정 연락 버튼에 가리지 않도록 아래쪽 여백을 둔다 */}
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-8 pt-6">{children}</main>

        <footer className="mx-auto w-full max-w-2xl px-5 pb-24 text-center text-xs text-zinc-500">
          <p>컬처포이즈 · 대표 박향미</p>
          <p className="mt-1">
            <Link href="/privacy" className="underline underline-offset-2 hover:text-zinc-700">
              개인정보 안내
            </Link>
          </p>
        </footer>

        <ContactBar />
      </body>
    </html>
  );
}
