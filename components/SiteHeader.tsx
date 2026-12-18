// 화면 맨 위 머리: 로고의 두 가지 색 띠 + 로고. 방문자 화면과 관리자 화면이 함께 쓴다.
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { OfflineNotice } from "@/components/OfflineNotice";

export function SiteHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="flex h-[3px]" aria-hidden>
        <span className="flex-[3] bg-navy" />
        <span className="flex-1 bg-clay" />
      </div>
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-6">
        <Logo />
        {right ?? <span className="text-[10px] tracking-[0.22em] text-muted">CULTURE POISE</span>}
      </div>
      <OfflineNotice />
    </header>
  );
}
