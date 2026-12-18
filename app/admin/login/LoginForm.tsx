"use client";
// 관리자 로그인 입력 칸: 이메일 + 비밀번호. 틀린 이유(이메일/비밀번호 중 무엇)는 알려 주지 않는다.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { EMPTY_LOCK, recordFailure, remainingLock, type LockState } from "@/lib/login-lock";
import { inputClass, labelClass, primaryButtonClass } from "@/components/admin/styles";

const LOCK_KEY = "cp-admin-login-lock";

function readLock(): LockState {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY) ?? "") as LockState;
  } catch {
    return EMPTY_LOCK;
  }
}

export function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const now = Date.now();
    const lock = readLock();
    const wait = remainingLock(lock, now);
    if (wait > 0) {
      setMessage(`로그인 시도가 너무 많아요. ${Math.ceil(wait / 60000)}분 뒤에 다시 시도해 주세요.`);
      return;
    }

    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const { error } = await createSupabaseBrowserClient().auth.signInWithPassword({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setPending(false);

    if (error) {
      const next = recordFailure(lock, now);
      localStorage.setItem(LOCK_KEY, JSON.stringify(next));
      setMessage(
        error.status === 429
          ? "로그인 시도가 너무 많아요. 잠시 뒤에 다시 시도해 주세요."
          : "이메일 또는 비밀번호가 맞지 않아요.",
      );
      return;
    }
    localStorage.removeItem(LOCK_KEY);
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <label className="block">
        <span className={labelClass}>이메일</span>
        <input name="email" type="email" required autoComplete="username" className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>비밀번호</span>
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </label>
      {message && (
        <p role="alert" className="text-sm text-clay">
          {message}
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
