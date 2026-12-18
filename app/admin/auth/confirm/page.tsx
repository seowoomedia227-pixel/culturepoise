import type { Metadata } from "next";
import { ConfirmReset } from "./ConfirmReset";

export const metadata: Metadata = { title: "재설정 링크 확인" };

// 비밀번호 재설정 메일의 링크가 도착하는 화면
export default function ConfirmPage() {
  return <ConfirmReset />;
}
