// AI 상담 설정과 앱 전체 하루 질문 수 (한국 시간 자정에 초기화)
import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { kstDay } from "@/lib/kst";
import type { AskStatus } from "@/lib/ai/types";

async function readSettings() {
  const { data, error } = await createServiceClient()
    .from("settings")
    .select("ai_enabled, per_browser_daily_limit, daily_total_limit")
    .eq("id", 1)
    .single();
  if (error) throw new Error("AI 설정을 읽지 못했습니다.");
  return data;
}

// 오늘 앱 전체에서 쓴 질문 수
export async function getTodayUsage(): Promise<number> {
  const { data, error } = await createServiceClient()
    .from("daily_usage")
    .select("count")
    .eq("day", kstDay())
    .maybeSingle();
  if (error) throw new Error("질문 수를 읽지 못했습니다.");
  return data?.count ?? 0;
}

// 질문창을 열 때: 지금 쓸 수 있는지와 브라우저당 하루 횟수
export async function getAskStatus(): Promise<AskStatus> {
  const [settings, used] = await Promise.all([readSettings(), getTodayUsage()]);
  return {
    available: settings.ai_enabled && used < settings.daily_total_limit,
    limit: settings.per_browser_daily_limit,
  };
}

// 질문 한 번을 쓴다. AI가 꺼져 있거나 하루 한도를 넘으면 false.
export async function takeQuestion(): Promise<boolean> {
  const settings = await readSettings();
  if (!settings.ai_enabled) return false;
  const { data, error } = await createServiceClient().rpc("try_increment_daily_usage", {
    p_day: kstDay(),
    p_limit: settings.daily_total_limit,
  });
  if (error) throw new Error("질문 수를 세지 못했습니다.");
  return data === true;
}
