import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "관리자 로그인" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <p className="kicker">Admin</p>
      <h1 className="mt-4 font-serif text-[1.8rem] font-bold text-navy">관리자 로그인</h1>
      <p className="mt-2 text-sm text-muted">컬처포이즈 대표만 이용할 수 있는 화면입니다.</p>
      <LoginForm />
    </div>
  );
}
