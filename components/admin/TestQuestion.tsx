"use client";
// 관리자 '테스트 질문' 칸: 분야를 골라 물어보고, 방문자에게 보일 답변을 그대로 확인한다
import { startTransition, useActionState } from "react";
import { testQuestion } from "@/app/admin/actions";
import { AnswerView } from "@/components/AnswerView";
import { FieldSelect } from "@/components/admin/Fields";
import { inputClass, labelClass, primaryButtonClass } from "@/components/admin/styles";
import { MAX_QUESTION_LENGTH } from "@/lib/ai/types";

export function TestQuestion() {
  const [state, formAction, pending] = useActionState(testQuestion, null);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-4"
    >
      <FieldSelect />
      <label className="block">
        <span className={labelClass}>질문</span>
        <textarea
          name="question"
          rows={3}
          required
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="예: 펄프아트 체험은 누가 할 수 있나요?"
          className={inputClass}
        />
      </label>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "답변 준비 중…" : "테스트 질문하기"}
      </button>
      <div aria-live="polite">
        {!pending && state?.ok && (
          <div className="border border-rule bg-white/70 p-5">
            <AnswerView result={state.result} />
          </div>
        )}
        {!pending && state && !state.ok && <p className="text-sm text-clay-deep">{state.message}</p>}
      </div>
    </form>
  );
}
