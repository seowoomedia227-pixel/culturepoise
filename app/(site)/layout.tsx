// 방문자 화면 틀: 머리(로고), 본문, 꼬리(개인정보 안내)와 하단 고정 연락 버튼
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-12 pt-10">{children}</main>
      <SiteFooter />
    </>
  );
}
