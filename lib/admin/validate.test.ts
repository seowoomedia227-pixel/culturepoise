import { describe, expect, it } from "vitest";
import { parseProgram, parseSiteContent, safeAdminPath } from "./validate";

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

  it("없는 분야와 빈 이름은 거절한다", () => {
    expect(parseProgram(form({ field_key: "daon", name: "체험" })).ok).toBe(false);
    expect(parseProgram(form({ field_key: "craft", name: "  " })).ok).toBe(false);
  });
});

describe("소개 문구 입력 검사", () => {
  it("정해진 항목만 고칠 수 있다", () => {
    expect(parseSiteContent(form({ key: "tagline", value: "소개" })).ok).toBe(true);
    expect(parseSiteContent(form({ key: "secret", value: "x" })).ok).toBe(false);
  });
});

describe("재설정 후 이동 주소", () => {
  it("관리자 화면 안으로만 보낸다", () => {
    expect(safeAdminPath("/admin/password")).toBe("/admin/password");
    expect(safeAdminPath("https://evil.example")).toBe("/admin");
    expect(safeAdminPath("//evil.example")).toBe("/admin");
    expect(safeAdminPath(null)).toBe("/admin");
  });
});
