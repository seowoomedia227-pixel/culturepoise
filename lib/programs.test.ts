// 핵심 동작 테스트: 네이버 예약 버튼 표시 조건
import { describe, expect, it } from "vitest";
import { canBook } from "./programs";

describe("canBook (네이버 예약 버튼 표시 조건)", () => {
  it("운영 중이고 예약 링크가 있으면 보인다", () => {
    expect(canBook({ status: "active", booking_url: "https://booking.naver.com/abc" })).toBe(true);
  });
  it("예약 링크가 없으면 보이지 않는다", () => {
    expect(canBook({ status: "active", booking_url: null })).toBe(false);
  });
  it("개발 예정 프로그램은 링크가 있어도 보이지 않는다", () => {
    expect(canBook({ status: "planned", booking_url: "https://booking.naver.com/abc" })).toBe(false);
  });
  it("https가 아닌 링크는 보이지 않는다", () => {
    expect(canBook({ status: "active", booking_url: "javascript:alert(1)" })).toBe(false);
  });
});
