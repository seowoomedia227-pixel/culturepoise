// 관리자: AI 상담 (켜기·끄기와 질문 제한, 테스트 질문, 답변 평가 통계)
import type { Metadata } from "next";
import { Suspense } from "react";
import { AiPanel } from "@/components/admin/AiPanel";
import { AdminLoading } from "@/components/admin/Loading";
import { daysBefore, summarizeFeedback, type FeedbackRow } from "@/lib/admin/feedback";
import { getTodayUsage } from "@/lib/ai/limits";
import { requireAdmin } from "@/lib/auth";
import { kstDay } from "@/lib/kst";

export const metadata: Metadata = { title: "AI 상담 관리" };

export default function AiPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AiEditor />
    </Suspense>
  );
}

async function AiEditor() {
  const { supabase } = await requireAdmin();
  const today = kstDay();
  const [settings, feedback, usedToday] = await Promise.all([
    supabase.from("settings").select("ai_enabled, per_browser_daily_limit, daily_total_limit").eq("id", 1).single(),
    supabase.from("feedback_stats").select("field_key, day, count").gte("day", daysBefore(today, 29)),
    getTodayUsage().catch(() => null),
  ]);
  if (settings.error || feedback.error || usedToday === null) {
    return <p className="text-sm text-clay-deep">AI 상담 정보를 불러오지 못했어요. 새로고침해 주세요.</p>;
  }
  return (
    <AiPanel
      settings={settings.data}
      usedToday={usedToday}
      feedback={summarizeFeedback(feedback.data as FeedbackRow[], today)}
    />
  );
}
