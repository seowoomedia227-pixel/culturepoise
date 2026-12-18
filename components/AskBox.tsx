"use client";
// AI 질문창: 질문 입력, 남은 횟수, 답변과 안내 버튼, '답변이 틀렸어요'.
// AI를 쓸 수 없거나 오늘 횟수를 다 쓰면 안내와 연락처 버튼으로 바뀐다.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnswerView, type AskResult } from "@/components/AnswerView";
import { ContactButtons } from "@/components/ContactButtons";
import { MAX_QUESTION_LENGTH, type AskAnswer, type AskStatus } from "@/lib/ai/types";
import { countToday } from "@/lib/ask-count";
import { kstDay } from "@/lib/kst";
import type { FieldKey } from "@/lib/site";

const COUNT_KEY = "cp-ask-count";
const RECHECK_MS = 60_000;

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

export function AskBox({ field, faq }: { field: FieldKey; faq: string[] }) {
  const [status, setStatus] = useState<AskStatus | null>(null);
  const [used, setUsed] = useState(0);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AskResult | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [reported, setReported] = useState(false);

  const available = useRef(false);

  useEffect(() => {
    available.current = status?.available ?? false;
  }, [status]);

  // 처음 열 때, 화면으로 돌아왔을 때, 인터넷이 다시 연결됐을 때 이용 가능 여부와 남은 횟수를 확인한다.
  // 화면을 계속 켜 둔 경우에는 자정이 지났거나 AI를 쓸 수 없는 동안에만 1분마다 다시 확인한다.
  useEffect(() => {
    let active = true;
    let day = kstDay();
    async function check() {
      day = kstDay();
      const next = await fetch("/api/ask")
        .then((res) => (res.ok ? (res.json() as Promise<AskStatus>) : null))
        .catch(() => null);
      if (!active) return;
      setUsed(readCount());
      // 다시 확인하다 생긴 잠깐의 통신 오류로는 쓰던 질문창을 닫지 않는다
      setStatus((prev) => next ?? prev ?? { available: false, limit: 0 });
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && (!available.current || day !== kstDay())) check();
    }, RECHECK_MS);

    check();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", check);
    };
  }, []);

  if (!status) return <div className="mt-4 h-40 animate-pulse bg-paper-deep" aria-label="질문창을 불러오는 중" />;

  const left = Math.max(0, status.limit - used);

  // 보냈으면 true. 질문 버튼을 눌렀을 때 쓰던 글이 지워지지 않도록, 입력 칸은 부르는 쪽에서 비운다.
  async function ask(text: string): Promise<boolean> {
    if (!text || pending || !status) return false;

    // 다른 탭에서 쓴 횟수와 자정이 지난 것까지 반영해 다시 센다
    const current = readCount();
    setUsed(current);
    if (current >= status.limit) return false;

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
        return false;
      }
      if (!res.ok) throw new Error();
      const answer = (await res.json()) as AskAnswer;
      const next = readCount() + 1;
      saveCount(next);
      setUsed(next);
      setResult({ ...answer, question: text });
      return true;
    } catch {
      setMessage("답변을 받지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
      return false;
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await ask(question.trim())) setQuestion("");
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
            <AnswerView result={result} />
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
        {message && <p className="text-sm text-clay-deep">{message}</p>}
      </div>

      {!status.available ? (
        <Notice text="지금은 AI 상담을 이용할 수 없어요" />
      ) : left === 0 ? (
        <Notice text="오늘 질문 횟수를 모두 사용했어요. 내일 다시 이용하시거나 아래 연락처로 문의해 주세요" />
      ) : (
        <form onSubmit={onSubmit}>
          <ul aria-label="자주 묻는 질문" className="mb-5 flex flex-wrap gap-2 empty:hidden">
            {faq.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => ask(item)}
                  disabled={pending}
                  className="border border-navy/30 bg-white px-3.5 py-2 text-left text-sm text-navy hover:border-navy disabled:opacity-40"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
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
