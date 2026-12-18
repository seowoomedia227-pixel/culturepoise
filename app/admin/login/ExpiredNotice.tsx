"use client";
// 재설정 링크가 만료됐거나 이미 쓴 링크일 때 로그인 화면 위쪽에 보여 주는 안내
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function ExpiredNotice() {
  const params = useSearchParams();
  if (params.get("link") !== "expired") return null;
  return (
    <p role="alert" className="mt-6 border-l-2 border-clay pl-4 text-sm leading-relaxed text-ink">
      재설정 링크가 만료됐거나 이미 사용한 링크예요.{" "}
      <Link href="/admin/forgot" className="text-clay-deep underline underline-offset-4">
        새 링크 받기
      </Link>
    </p>
  );
}
