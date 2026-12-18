"use client";
// 관리자 저장 양식 공통 틀: 저장 중 표시와 결과 안내(저장했어요 / 오류)를 보여 준다.
// 입력 실수로 저장이 거절돼도 쓰던 내용이 지워지지 않도록, 양식 자동 초기화를 쓰지 않는다.
import { startTransition, useActionState, useRef, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/actions";
import { dangerButtonClass, primaryButtonClass } from "@/components/admin/styles";

type Action = (prev: ActionResult, form: FormData) => Promise<ActionResult>;

export function ActionForm({
  action,
  children,
  submitLabel = "저장",
  className = "",
  resetOnSuccess = false,
}: {
  action: Action;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(async (prev: ActionResult, form: FormData) => {
    const result = await action(prev, form);
    // 새 자료 추가 양식은 저장에 성공하면 칸을 비운다
    if (result?.ok && resetOnSuccess) formRef.current?.reset();
    return result;
  }, null);

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={`space-y-4 ${className}`}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "저장 중…" : submitLabel}
        </button>
        {state && (
          <p role="status" className={`text-sm ${state.ok ? "text-forest-deep" : "text-clay-deep"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

// 삭제 버튼: 한 번 더 묻고 지운다
export function DeleteButton({ action, id, label }: { action: Action; id: string; label: string }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!window.confirm(`'${label}'을(를) 삭제할까요? 삭제하면 되돌릴 수 없어요.`)) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="flex items-center gap-3"
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pending} className={dangerButtonClass}>
        {pending ? "삭제 중…" : "삭제"}
      </button>
      {state && !state.ok && <p className="text-sm text-clay-deep">{state.message}</p>}
    </form>
  );
}
