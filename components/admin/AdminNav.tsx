"use client";
// 관리자 화면 메뉴(탭). 지금 보고 있는 메뉴에 밑줄을 긋는다.
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "프로그램" },
  { href: "/admin/records", label: "이력·저서" },
  { href: "/admin/content", label: "소개 문구" },
  { href: "/admin/ai", label: "AI 상담" },
  { href: "/admin/backup", label: "백업" },
  { href: "/admin/password", label: "비밀번호" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="-mx-6 overflow-x-auto border-b border-ink/80 px-6">
      <ul className="flex gap-6 whitespace-nowrap text-sm">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px inline-block border-b-2 py-3 font-semibold ${
                  active ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
