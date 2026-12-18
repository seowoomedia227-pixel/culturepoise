// 없는 주소로 들어왔을 때 보여 주는 화면
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
      <h1 className="text-xl font-bold text-[#1f2a5c]">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-sm text-zinc-600">주소를 다시 확인하시거나 첫 화면에서 활동 분야를 골라 주세요.</p>
      <Link href="/" className="mt-4 inline-block rounded-full bg-[#1f2a5c] px-4 py-2 text-sm font-semibold text-white">
        첫 화면으로
      </Link>
    </div>
  );
}
