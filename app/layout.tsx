// 모든 화면의 바탕 틀: 글꼴·색만 정한다. 방문자 화면의 머리·꼬리·연락 버튼은 (site)/layout.tsx에 있다.
import type { Metadata, Viewport } from "next";
import { Noto_Serif_KR } from "next/font/google";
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
      <body className="flex min-h-full flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
