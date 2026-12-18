import { describe, expect, it } from "vitest";
import { parseProgram, parseSiteContent } from "./validate";

function form(values: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

describe("프로그램 입력 검사", () => {
  it("빈칸은 비워 두고, 공개등급을 고르지 않으면 '관리자 전용'이 된다", () => {
    const r = parseProgram(form({ field_key: "craft", name: " 펄프아트 체험 ", fee: "" }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.name).toBe("펄프아트 체험");
      expect(r.value.fee).toBeNull();
      expect(r.value.visibility).toBe("admin");
      expect(r.value.status).toBe("planned");
    }
  });

  it("https가 아닌 예약 링크는 거절한다", () => {
    expect(parseProgram(form({ field_key: "craft", name: "체험", booking_url: "http://x.com" })).ok).toBe(false);
    expect(parseProgram(form({ field_key: "craft", name: "체험", booking_url: "javascript:alert(1)" })).ok).toBe(false);
  });

  it("너무 긴 글은 자르지 않고 어느 칸인지 알려 준다", () => {
    const r = parseProgram(form({ field_key: "craft", name: "체험", target: "가".repeat(201) }));
    expect(r).toEqual({ ok: false, message: "'대상' 칸이 너무 길어요. 200자까지 쓸 수 있는데 지금 201자예요." });
    expect(parseProgram(form({ field_key: "craft", name: "체험", target: "가".repeat(200) })).ok).toBe(true);
  });

  it("없는 분야와 빈 이름은 거절한다", () => {
    expect(parseProgram(form({ field_key: "daon", name: "체험" })).ok).toBe(false);
    expect(parseProgram(form({ field_key: "craft", name: "  " })).ok).toBe(false);
  });
});

describe("소개 문구 입력 검사", () => {
  it("정해진 항목만 고칠 수 있다", () => {
    expect(parseSiteContent(form({ key: "tagline", value: "소개", visibility: "public" })).ok).toBe(true);
    expect(parseSiteContent(form({ key: "secret", value: "x" })).ok).toBe(false);
  });
  it("첫 화면 큰 제목은 비우거나 숨길 수 없고, 다른 문구는 할 수 있다", () => {
    expect(parseSiteContent(form({ key: "tagline", value: " ", visibility: "public" })).ok).toBe(false);
    expect(parseSiteContent(form({ key: "tagline", value: "소개", visibility: "admin" })).ok).toBe(false);
    expect(parseSiteContent(form({ key: "quote", value: "", visibility: "admin" })).ok).toBe(true);
  });
});
