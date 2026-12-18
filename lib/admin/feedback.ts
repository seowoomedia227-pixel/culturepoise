// '답변이 틀렸어요' 건수를 분야별로 오늘 / 최근 7일 / 최근 30일로 모은다 (한국 시간 날짜 기준)
import { FIELD_KEYS, type FieldKey } from "@/lib/site";

export type FeedbackRow = { field_key: string; day: string; count: number };
export type FeedbackSummary = { key: FieldKey; today: number; week: number; month: number };

// today에서 며칠 전 날짜("2026-12-18" → 6일 전 "2026-12-12")
export function daysBefore(today: string, days: number): string {
  return new Date(Date.parse(`${today}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
}

export function summarizeFeedback(rows: FeedbackRow[], today: string): FeedbackSummary[] {
  return FIELD_KEYS.map((key) => {
    const sumSince = (from: string) =>
      rows
        .filter((row) => row.field_key === key && row.day >= from && row.day <= today)
        .reduce((sum, row) => sum + row.count, 0);
    return { key, today: sumSince(today), week: sumSince(daysBefore(today, 6)), month: sumSince(daysBefore(today, 29)) };
  });
}
