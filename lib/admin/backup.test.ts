import { describe, expect, it } from "vitest";
import { BACKUP_TABLES, backupFileName } from "./backup";

describe("백업", () => {
  it("로그인·관리자·질문 통계 표는 백업에 담지 않는다", () => {
    expect(BACKUP_TABLES).not.toContain("admins");
    expect(BACKUP_TABLES).not.toContain("daily_usage");
    expect(BACKUP_TABLES).not.toContain("feedback_stats");
  });

  it("파일 이름은 한국 날짜를 쓴다 (밤 11시 = 다음 날 아님, 자정 넘으면 다음 날)", () => {
    expect(backupFileName(new Date("2026-12-18T14:00:00Z"))).toBe("culturepoise-backup-2026-12-18.json");
    expect(backupFileName(new Date("2026-12-18T15:30:00Z"))).toBe("culturepoise-backup-2026-12-19.json");
  });
});
