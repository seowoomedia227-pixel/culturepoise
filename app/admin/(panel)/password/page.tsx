// 관리자: 비밀번호 바꾸기 (재설정 메일 링크를 누르면 이 화면으로 온다)
import type { Metadata } from "next";
import { changePassword } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextInput } from "@/components/admin/Fields";

export const metadata: Metadata = { title: "비밀번호 바꾸기" };

export default function PasswordPage() {
  return (
    <div className="max-w-sm">
      <h2 className="font-serif text-lg font-bold text-ink">새 비밀번호 정하기</h2>
      <p className="mt-1 text-sm text-muted">10자 이상으로, 다른 곳에서 쓰지 않는 비밀번호를 정해 주세요.</p>
      <ActionForm action={changePassword} submitLabel="비밀번호 바꾸기" resetOnSuccess className="mt-6">
        <TextInput name="password" label="새 비밀번호" type="password" required />
        <TextInput name="confirm" label="새 비밀번호 확인" type="password" required />
      </ActionForm>
    </div>
  );
}
