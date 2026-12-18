// 임시 글자 로고: 명함 로고의 네 가지 색을 작은 사각형으로, 이름은 명조로 표현한다.
// 대표가 로고 이미지 파일을 주면 이 부분을 이미지로 바꾼다.
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="컬처포이즈 첫 화면으로">
      <span className="grid grid-cols-2 gap-[2px]" aria-hidden>
        <span className="size-2 bg-mustard" />
        <span className="size-2 bg-navy" />
        <span className="size-2 bg-forest" />
        <span className="size-2 bg-clay" />
      </span>
      <span className="font-serif text-lg font-bold tracking-tight text-navy">컬처포이즈</span>
    </Link>
  );
}
