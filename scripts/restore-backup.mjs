// 백업 파일로 자료 되돌리기 (개발 담당이 BACKUP.md 순서대로 실행)
// 사용법:
//   미리 보기: npm run backup:restore -- "백업파일 경로"
//   실제 적용: npm run backup:restore -- "백업파일 경로" --apply
// 백업 파일에는 관리자 전용 자료가 들어 있어, 실수로 커밋되지 않도록 프로젝트 폴더 밖에 있는 파일만 받는다.
// 백업 파일에 있는 내용으로 덮어쓰고, 백업 이후 새로 생긴 프로그램·이력은 지운다.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2];
const apply = process.argv.includes("--apply");
if (!file) {
  console.error("백업 파일 경로를 적어 주세요. 예: npm run backup:restore -- ../culturepoise-backup-2026-12-18.json");
  process.exit(1);
}

const projectDir = fileURLToPath(new URL("..", import.meta.url));
const fromProject = path.relative(projectDir, path.resolve(file));
if (!path.isAbsolute(fromProject) && fromProject.split(path.sep)[0] !== "..") {
  console.error("백업 파일이 프로젝트 폴더 안에 있어요. 실수로 커밋되지 않도록 바탕화면처럼 폴더 밖으로 옮긴 뒤 다시 실행해 주세요.");
  process.exit(1);
}

const backup = JSON.parse(await readFile(file, "utf8"));
if (backup.app !== "culturepoise" || backup.version !== 1 || !backup.tables) {
  console.error("컬처포이즈 백업 파일이 아니에요.");
  process.exit(1);
}

// 되돌리는 순서와 각 표의 기본 키 (분야를 먼저 되돌려야 프로그램·이력이 연결된다)
const TABLES = [
  ["fields", "key"],
  ["site_content", "key"],
  ["settings", "id"],
  ["programs", "id"],
  ["records", "id"],
];

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

console.log(`백업 시각: ${backup.created_at}`);
for (const [table, key] of TABLES) {
  const rows = backup.tables[table] ?? [];
  const { data: current, error } = await db.from(table).select(key);
  if (error) throw new Error(`${table} 표를 읽지 못했어요: ${error.message}`);
  const keep = new Set(rows.map((r) => String(r[key])));
  // 분야·설정은 지우지 않는다 (고정 항목)
  const removable = table === "programs" || table === "records" || table === "site_content";
  const toDelete = removable ? current.filter((r) => !keep.has(String(r[key]))).map((r) => r[key]) : [];
  console.log(`- ${table}: 백업 ${rows.length}건으로 덮어쓰기, 백업에 없는 ${toDelete.length}건 삭제`);

  if (!apply) continue;
  if (rows.length) {
    const { error: upsertError } = await db.from(table).upsert(rows, { onConflict: key });
    if (upsertError) throw new Error(`${table} 되돌리기 실패: ${upsertError.message}`);
  }
  if (toDelete.length) {
    const { error: deleteError } = await db.from(table).delete().in(key, toDelete);
    if (deleteError) throw new Error(`${table} 정리 실패: ${deleteError.message}`);
  }
}

console.log(apply ? "되돌리기를 마쳤어요. 방문자 화면은 1시간 안에, 또는 관리자 화면에서 아무 항목이나 저장하면 바로 반영돼요." : "미리 보기였어요. 실제로 적용하려면 끝에 --apply 를 붙여 다시 실행하세요.");
