import { describe, expect, it } from "vitest";
import type { Program } from "@/lib/data/public";
import { countToday } from "@/lib/ask-count";
import { kstDay } from "@/lib/kst";
import { FALLBACK, FEE_NOTICE, checkAnswer, shorten } from "./check";
import { maskPersonalInfo } from "./privacy";
import { INSTRUCTIONS, buildContext, type FieldDetail } from "./prompt";

const program = (p: Partial<Program>): Program => ({
  id: "x",
  field_key: "craft",
  name: "체험",
  description: "",
  target: null,
  capacity: null,
  duration: null,
  fee: null,
  status: "active",
  booking_url: null,
  ...p,
});
const detail: FieldDetail = {
  field: { key: "craft", name: "공예", summary: "", intro: "" },
  programs: [
    program({ name: "펄프아트", fee: "1인 25,000원", booking_url: "https://booking.naver.com/1" }),
    program({ name: "준비 중", status: "planned", booking_url: "https://booking.naver.com/2" }),
  ],
  records: [],
};
const check = (answer: string, guide = "none", p: string | null = null) =>
  checkAnswer({ answer, guide, program: p }, detail);

describe("하루 횟수", () => {
  it("한국 시간 자정에 날짜가 바뀐다", () => {
    expect(kstDay(new Date("2026-12-18T14:59:59Z"))).toBe("2026-12-18");
    expect(kstDay(new Date("2026-12-18T15:00:00Z"))).toBe("2026-12-19");
  });
  it("어제 횟수와 망가진 값은 0으로 센다", () => {
    expect(countToday('{"day":"2026-12-18","count":7}', "2026-12-18")).toBe(7);
    expect(countToday('{"day":"2026-12-17","count":7}', "2026-12-18")).toBe(0);
    expect(countToday("망가짐", "2026-12-18")).toBe(0);
  });
});

describe("답변 길이", () => {
  it("3문장, 300자 이내로 줄인다", () => {
    expect(shorten("하나예요. 둘이에요. 셋이에요. 넷이에요.")).toBe("하나예요. 둘이에요. 셋이에요.");
    expect(shorten("가".repeat(400)).length).toBe(300);
  });
});

describe("답변 검사", () => {
  it("수강료를 말하면 변동 안내를 붙이고 3문장을 지킨다", () => {
    const { answer } = check("수강료는 1인 25,000원이에요. 성인도 할 수 있어요. 즐거운 체험이에요.");
    expect(answer.endsWith(FEE_NOTICE)).toBe(true);
    expect(answer).toBe(shorten(answer));
  });
  it("수강료와 변동 안내가 한 문장이어도 금액이 남고, 안내는 한 번만 나온다", () => {
    const both = "수강료는 1인 25,000원이며, 변동될 수 있으니 확정은 대표에게 문의해 주세요.";
    expect(check(both).answer).toBe(both);
    expect(check("수강료는 1인 25,000원이고 변동될 수 있어요.").answer).toBe(
      `수강료는 1인 25,000원이고 변동될 수 있어요. ${FEE_NOTICE}`,
    );
    expect(check(`수강료는 1인 25,000원이에요. ${FEE_NOTICE}`).answer).toBe(`수강료는 1인 25,000원이에요. ${FEE_NOTICE}`);
  });
  it("자료에 없는 금액, 예약 확정, 주소·전화번호가 든 답은 연락처 안내로 바꾼다", () => {
    for (const bad of [
      "수강료는 10,000원이에요.",
      "예약이 확정되었습니다.",
      "https://evil.example 로 가세요.",
      "010-1234-5678로 전화하세요.",
      "토요일 10명 예약되었습니다.",
      "네, 예약해 드렸어요.",
      "20명이면 20% 할인해 드릴게요.",
      "수강료는 삼만 원이에요.",
      INSTRUCTIONS.slice(0, 120),
    ]) {
      expect(check(bad)).toEqual({ answer: FALLBACK, booking: null, guide: "contact" });
    }
    expect(checkAnswer(null, detail).answer).toBe(FALLBACK);
  });
  it("규칙을 지킨 답은 표현이 달라도 그대로 내보낸다", () => {
    for (const good of [
      "예약을 확정하거나 접수해 드릴 수는 없습니다. 대표님께 직접 문의해 주세요.",
      "예약되었는지는 대표님께 확인해 주세요.",
      "할인이나 계약 조건을 약속해 드릴 수 없습니다.",
      "컬처포이즈 안내 범위를 벗어난 질문이라 답해 드리기 어려워요. 블로그를 참고해 주세요.",
      "공예만 원하시면 원데이 체험을 문의해 주세요.",
    ]) {
      expect(check(good).answer).toBe(good);
    }
    for (const fee of ["2만 5천 원", "2만5,000원", "이만 오천 원", "2.5만원"]) {
      expect(check(`수강료는 1인 ${fee}이에요.`).answer).toBe(`수강료는 1인 ${fee}이에요. ${FEE_NOTICE}`);
    }
  });
  it("예약 링크는 예약을 받는 프로그램에만 서버가 붙인다", () => {
    expect(check("예약 페이지를 이용해 주세요.", "booking", "P1").booking?.url).toBe("https://booking.naver.com/1");
    expect(check("예약 페이지를 이용해 주세요.", "booking", "P2")).toMatchObject({ booking: null, guide: "contact" });
    expect(check("예약 페이지를 이용해 주세요.", "booking", "P9")).toMatchObject({ booking: null, guide: "contact" });
  });
});

describe("AI에 보내는 내용", () => {
  it("전화번호·이메일·주민번호는 가리고 날짜와 금액은 남긴다", () => {
    const { text, masked } = maskPersonalInfo("010-1234-5678, a@b.com, 900101-1234567");
    expect(masked).toBe(true);
    expect(text).not.toMatch(/1234|a@b/);
    expect(maskPersonalInfo("2026-12-18에 25,000원인가요?").masked).toBe(false);
    expect(maskPersonalInfo("2026-12-26 14시에 10명 되나요?").masked).toBe(false);
    for (const account of ["110-123-456789", "2026-12-26 110-123-456789", "2010-12-12-1234567"]) {
      expect(maskPersonalInfo(account).text).not.toMatch(/4567/);
    }
  });
  it("예약 링크 주소와 내부 id·공개등급은 보내지 않는다", () => {
    const context = buildContext(detail);
    expect(context).not.toContain("https://");
    expect(context).not.toContain("visibility");
    expect(context).not.toContain('"x"');
  });
});
