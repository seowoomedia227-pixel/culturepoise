// 없는 주소로 들어왔을 때 보여 주는 화면
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-20 text-center">
        <p className="kicker">404</p>
        <h1 className="mt-4 font-serif text-2xl font-bold text-navy">페이지를 찾을 수 없어요</h1>
        <p className="mt-3 text-sm text-muted">주소를 다시 확인하시거나 첫 화면에서 활동 분야를 골라 주세요.</p>
        <Link href="/" className="mt-6 inline-block border-b border-navy pb-0.5 text-sm font-semibold text-navy">
          첫 화면으로
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
