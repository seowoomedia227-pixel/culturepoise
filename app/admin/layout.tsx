// 관리자 화면 공통 틀 (방문자용 연락 버튼은 넣지 않는다)
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SiteHeader right={<span className="kicker">Admin</span>} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-20 pt-10">{children}</main>
    </>
  );
}
