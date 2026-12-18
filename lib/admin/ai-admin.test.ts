import { describe, expect, it } from "vitest";
import { summarizeFeedback } from "./feedback";
import { parseSettings } from "./validate";

function settings(ai_enabled: string, per: string, total: string) {
  const form = new FormData();
  form.set("ai_enabled", ai_enabled);
  form.set("per_browser_daily_limit", per);
  form.set("daily_total_limit", total);
  return parseSettings(form);
}

describe("AI 상담 설정", () => {
  it("켜기·끄기와 숫자를 읽는다", () => {
    expect(settings("off", "1", "100")).toEqual({
      ok: true,
      value: { ai_enabled: false, per_browser_daily_limit: 1, daily_total_limit: 100 },
    });
  });
  it("빈칸·0·음수·소수·너무 큰 수는 거절한다", () => {
    for (const bad of ["", "0", "-1", "1.5", "1001", "많이"]) expect(settings("on", bad, "100").ok).toBe(false);
    expect(settings("on", "20", "100001").ok).toBe(false);
    expect(settings("", "20", "100").ok).toBe(false);
  });
});

describe("답변 평가 통계", () => {
  it("분야별로 오늘·7일·30일을 나눠 더한다", () => {
    const rows = [
      { field_key: "craft", day: "2026-12-18", count: 2 },
      { field_key: "craft", day: "2026-12-12", count: 3 },
      { field_key: "craft", day: "2026-12-11", count: 4 },
      { field_key: "craft", day: "2026-11-18", count: 9 },
      { field_key: "ai", day: "2026-12-18", count: 1 },
    ];
    const result = summarizeFeedback(rows, "2026-12-18");
    expect(result.find((r) => r.key === "craft")).toEqual({ key: "craft", today: 2, week: 5, month: 9 });
    expect(result.find((r) => r.key === "local")).toEqual({ key: "local", today: 0, week: 0, month: 0 });
  });
});
