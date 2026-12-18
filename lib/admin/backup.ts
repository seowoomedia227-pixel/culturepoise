// 백업 파일 내용 만들기: 콘텐츠·설정 표만 담고, 로그인 정보·관리자 목록·키는 담지 않는다.
import type { SupabaseClient } from "@supabase/supabase-js";

// 백업에 담는 표 (이 목록에 없는 표는 절대 내보내지 않는다)
export const BACKUP_TABLES = ["fields", "programs", "records", "site_content", "settings"] as const;

export type Backup = {
  app: "culturepoise";
  version: 1;
  created_at: string;
  tables: Record<(typeof BACKUP_TABLES)[number], unknown[]>;
};

export async function buildBackup(supabase: SupabaseClient, now = new Date()): Promise<Backup> {
  const results = await Promise.all(BACKUP_TABLES.map((table) => supabase.from(table).select("*")));
  const tables = {} as Backup["tables"];
  BACKUP_TABLES.forEach((table, i) => {
    const { data, error } = results[i];
    if (error) throw new Error(`${table} 표를 읽지 못했습니다.`);
    tables[table] = data ?? [];
  });
  return { app: "culturepoise", version: 1, created_at: now.toISOString(), tables };
}

// 파일 이름: culturepoise-backup-2026-12-18.json (한국 날짜 기준)
export function backupFileName(now = new Date()): string {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return `culturepoise-backup-${kst.toISOString().slice(0, 10)}.json`;
}
