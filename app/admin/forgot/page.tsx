"use client";
// 비밀번호 재설정 메일 요청. 등록된 이메일인지 아닌지는 알려 주지 않는다 (같은 안내 문구).
import Link from "next/link";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { inputClass, labelClass, primaryButtonClass } from "@/components/admin/styles";

export default function ForgotPage() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const { error } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/auth/callback?next=/admin/password`,
    });
    setPending(false);
    if (error?.status === 429) {
      setMessage("메일 요청이 너무 많아요. 한 시간쯤 뒤에 다시 시도해 주세요.");
      return;
    }
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-sm">
      <p className="kicker">Admin</p>
      <h1 className="mt-4 font-serif text-[1.8rem] font-bold text-navy">비밀번호 재설정</h1>
      {sent ? (
        <p className="mt-6 text-[15px] leading-relaxed text-ink">
          등록된 관리자 이메일이라면 재설정 링크를 보냈어요. 메일의 링크를 누르면 새 비밀번호를 정할 수 있어요.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className={labelClass}>관리자 이메일</span>
            <input name="email" type="email" required autoComplete="username" className={inputClass} />
          </label>
          {message && (
            <p role="alert" className="text-sm text-clay">
              {message}
            </p>
          )}
          <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
            {pending ? "보내는 중…" : "재설정 링크 받기"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link href="/admin/login" className="text-muted underline underline-offset-4 hover:text-ink">
          로그인 화면으로
        </Link>
      </p>
    </div>
  );
}
