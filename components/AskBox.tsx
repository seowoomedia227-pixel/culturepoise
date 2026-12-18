"use client";
// AI 질문창: 질문 입력, 남은 횟수, 답변과 안내 버튼, '답변이 틀렸어요'.
// AI를 쓸 수 없거나 오늘 횟수를 다 쓰면 안내와 연락처 버튼으로 바뀐다.
import Link from "next/link";
import { useEffect, useState } from "react";
import { BlogButton, ContactButtons } from "@/components/ContactButtons";
import { MAX_QUESTION_LENGTH, type AskAnswer, type AskStatus } from "@/lib/ai/types";
import { countToday } from "@/lib/ask-count";
import { kstDay } from "@/lib/kst";
import type { FieldKey } from "@/lib/site";

const COUNT_KEY = "cp-ask-count";

function readCount(): number {
  try {
    return countToday(localStorage.getItem(COUNT_KEY), kstDay());
  } catch {
    return 0; // 저장소를 막아 둔 브라우저: 앱 전체 한도는 서버가 따로 지킨다
  }
}

function saveCount(count: number) {
  try {
    localStorage.setItem(COUNT_KEY, JSON.stringify({ day: kstDay(), count }));
  } catch {
    // 저장할 수 없으면 넘어간다
  }
}

type Result = AskAnswer & { question: string };

export function AskBox({ field }: { field: FieldKey }) {
  const [status, setStatus] = useState<AskStatus | null>(null);
  const [used, setUsed] = useState(0);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [reported, setReported] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/ask")
      .then((res) => (res.ok ? (res.json() as Promise<AskStatus>) : Promise.reject()))
      .catch((): AskStatus => ({ available: false, limit: 0 }))
      .then((next) => {
        if (!active) return;
        setUsed(readCount());
        setStatus(next);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!status) return <div className="mt-4 h-40 animate-pulse bg-paper-deep" aria-label="질문창을 불러오는 중" />;

  const left = Math.max(0, status.limit - used);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || pending || !status) return;

    // 다른 탭에서 쓴 횟수와 자정이 지난 것까지 반영해 다시 센다
    const current = readCount();
    setUsed(current);
    if (current >= status.limit) return;

    setPending(true);
    setMessage("");
    setResult(null);
    setReported(false);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field, question: text }),
      });
      if (res.status === 503) {
        setStatus({ ...status, available: false });
        return;
      }
      if (!res.ok) throw new Error();
      const answer = (await res.json()) as AskAnswer;
      const next = readCount() + 1;
      saveCount(next);
      setUsed(next);
      setResult({ ...answer, question: text });
      setQuestion("");
    } catch {
      setMessage("답변을 받지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }

  async function report() {
    setReported(true);
    const ok = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field }),
    }).then(
      (res) => res.ok,
      () => false,
    );
    if (!ok) {
      setReported(false);
      setMessage("평가를 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    }
  }

  return (
    <div className="mt-5 space-y-5">
      <div aria-live="polite" className="space-y-5">
        {pending && <p className="text-sm text-muted">등록된 자료를 확인하고 있어요…</p>}
        {result && (
          <div className="border border-rule bg-white/70 p-5">
            <p className="text-sm text-muted">질문: {result.question}</p>
            <p className="mt-3 text-[15px] leading-[1.9] text-ink">{result.answer}</p>
            {result.privacyNotice && (
              <p className="mt-3 text-sm text-clay">질문에 있던 개인정보는 지우고 처리했어요. 개인정보는 입력하지 마세요.</p>
            )}
            <div className="mt-4 empty:hidden">
              {result.booking && (
                <a
                  href={result.booking.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-navy px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  {result.booking.name} 네이버 예약 <span aria-hidden>↗</span>
                </a>
              )}
              {result.guide === "contact" && <ContactButtons />}
              {result.guide === "blog" && <BlogButton />}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-rule pt-3 text-xs text-muted">
              <span>AI가 만든 답변이라 틀릴 수 있어요.</span>
              {reported ? (
                <span role="status">알려 주셔서 고마워요.</span>
              ) : (
                <button type="button" onClick={report} className="shrink-0 underline underline-offset-4 hover:text-ink">
                  답변이 틀렸어요
                </button>
              )}
            </div>
          </div>
        )}
        {message && <p className="text-sm text-clay">{message}</p>}
      </div>

      {!status.available ? (
        <Notice text="지금은 AI 상담을 이용할 수 없어요" />
      ) : left === 0 ? (
        <Notice text="오늘 질문 횟수를 모두 사용했어요. 내일 다시 이용하시거나 아래 연락처로 문의해 주세요" />
      ) : (
        <form onSubmit={onSubmit}>
          <label htmlFor="ask-question" className="text-sm leading-relaxed text-muted">
            이 분야의 프로그램과 이력에 대해 궁금한 점을 적어 주세요.
          </label>
          <textarea
            id="ask-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxLength={MAX_QUESTION_LENGTH}
            rows={3}
            required
            placeholder="예: 어떤 프로그램이 있나요?"
            className="mt-2 block w-full resize-none border border-rule bg-white px-4 py-3 text-base text-ink outline-none placeholder:text-muted/70 focus:border-navy"
          />
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="text-xs text-muted">오늘 남은 질문 {left}번</p>
            <button
              type="submit"
              disabled={pending || !question.trim()}
              className="shrink-0 bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
            >
              {pending ? "답변 준비 중…" : "질문하기"}
            </button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            이름·연락처 등 개인정보는 입력하지 마세요.{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
              개인정보 안내
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <div role="status" className="space-y-4 bg-paper-deep p-5">
      <p className="font-serif text-base leading-relaxed text-ink">{text}</p>
      <ContactButtons />
    </div>
  );
}
