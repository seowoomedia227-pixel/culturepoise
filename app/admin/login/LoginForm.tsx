"use client";
// 관리자 로그인 입력 칸: 이메일 + 비밀번호. 확인과 반복 실패 제한은 서버(auth-actions.ts)가 한다.
import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn } from "@/app/admin/auth-actions";
import { inputClass, labelClass, primaryButtonClass } from "@/components/admin/styles";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, null);
  const [email, setEmail] = useState(""); // 틀렸을 때 이메일을 다시 적지 않도록 남겨 둔다

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <label className="block">
        <span className={labelClass}>이메일</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className={labelClass}>비밀번호</span>
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </label>
      {!pending && state?.message && (
        <p role="alert" className="text-sm text-clay-deep">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "확인 중…" : "로그인"}
      </button>
      <p className="text-center text-sm">
        <Link href="/admin/forgot" className="text-muted underline underline-offset-4 hover:text-ink">
          비밀번호를 잊으셨나요?
        </Link>
      </p>
    </form>
  );
}
