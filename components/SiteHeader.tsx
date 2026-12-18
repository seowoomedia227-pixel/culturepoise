// 화면 맨 위 머리: 명함 로고 4색 띠 + 로고. 방문자 화면과 관리자 화면이 함께 쓴다.
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { OfflineNotice } from "@/components/OfflineNotice";

export function SiteHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="grid h-[3px] grid-cols-4" aria-hidden>
        <span className="bg-navy" />
        <span className="bg-mustard" />
        <span className="bg-forest" />
        <span className="bg-clay" />
      </div>
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-6">
        <Logo />
        {right ?? <span className="text-[10px] tracking-[0.22em] text-muted">CULTURE POISE</span>}
      </div>
      <OfflineNotice />
    </header>
  );
}
