// 로그인한 관리자 화면 틀: 위쪽 메뉴(탭)와 로그인한 계정·로그아웃
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "@/app/admin/actions";
import { secondaryButtonClass } from "@/components/admin/styles";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-[1.8rem] font-bold text-navy">관리자 화면</h1>
        <Suspense fallback={null}>
          <AccountBox />
        </Suspense>
      </div>
      <AdminNav />
      {children}
    </div>
  );
}

async function AccountBox() {
  const { email } = await requireAdmin();
  return (
    <form action={signOut} className="flex items-center gap-3 text-xs text-muted">
      <span>{email}</span>
      <button type="submit" className={secondaryButtonClass}>
        로그아웃
      </button>
    </form>
  );
}
