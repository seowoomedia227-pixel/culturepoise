// 컬처포이즈 로고 (원본 그대로). 누르면 첫 화면으로 간다.
import Link from "next/link";
import { LOGO_NAVY, LOGO_NAVY_PATH, LOGO_ORANGE, LOGO_ORANGE_PATH, LOGO_VIEWBOX } from "@/lib/logo";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center py-2" aria-label="컬처포이즈 첫 화면으로">
      <svg viewBox={LOGO_VIEWBOX} className="h-6 w-auto" aria-hidden>
        <path fill={LOGO_NAVY} d={LOGO_NAVY_PATH} />
        <path fill={LOGO_ORANGE} d={LOGO_ORANGE_PATH} />
      </svg>
    </Link>
  );
}
