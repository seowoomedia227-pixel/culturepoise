"use client";
// 메일 링크에 담겨 온 일회용 로그인 정보를 로그인 상태로 바꾼 뒤 새 비밀번호 화면으로 보낸다.
// 필요한 정보가 링크 안에 모두 있어, 메일을 요청한 브라우저가 아니어도 열린다.
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { confirmRecovery } from "@/app/admin/auth-actions";
import { parseRecoveryHash } from "@/lib/recovery-link";

export function ConfirmReset() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    // 개발 모드에서는 효과가 두 번 실행되므로 한 번만 처리한다
    if (started.current) return;
    started.current = true;

    const tokens = parseRecoveryHash(window.location.hash);
    // 로그인 정보가 주소창과 방문 기록에 남지 않도록 바로 지운다
    window.history.replaceState(null, "", window.location.pathname);

    async function confirm() {
      const form = new FormData();
      if (tokens) {
        form.set("access_token", tokens.access_token);
        form.set("refresh_token", tokens.refresh_token);
      }
      const ok = tokens && (await confirmRecovery(form).catch(() => false));
      router.replace(ok ? "/admin/password" : "/admin/login?link=expired");
    }
    void confirm();
  }, [router]);

  return <p className="text-center text-sm text-muted">재설정 링크를 확인하고 있어요…</p>;
}
