// 임시 글자 로고: 명함 로고의 네 가지 색(남색·노랑·초록·주황)을 점으로 표현한다.
// 대표가 로고 이미지 파일을 주면 이 부분을 이미지로 바꾼다.
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="컬처포이즈 첫 화면으로">
      <span className="grid grid-cols-2 gap-0.5" aria-hidden>
        <span className="size-2.5 rounded-sm bg-[#f2c230]" />
        <span className="size-2.5 rounded-sm bg-[#1f2a5c]" />
        <span className="size-2.5 rounded-sm bg-[#3f9a6b]" />
        <span className="size-2.5 rounded-sm bg-[#e0662f]" />
      </span>
      <span className="text-lg font-bold tracking-tight text-[#1f2a5c]">컬처포이즈</span>
    </Link>
  );
}
