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

function stop(message) {
  console.error(message);
  process.exit(1);
}

const text = await readFile(file, "utf8").catch(() => stop("백업 파일을 열지 못했어요. 경로를 확인해 주세요."));
let backup;
try {
  backup = JSON.parse(text);
} catch {
  stop("백업 파일이 손상돼 읽을 수 없어요. 다른 백업 파일을 써 주세요.");
}
if (backup?.app !== "culturepoise" || backup.version !== 1 || !backup.tables) stop("컬처포이즈 백업 파일이 아니에요.");

// 되돌리는 표와 각 표의 기본 키
const TABLES = [
  ["fields", "key"],
  ["site_content", "key"],
  ["settings", "id"],
  ["programs", "id"],
  ["records", "id"],
];

// 빠진 표를 '자료 없음'으로 여겨 모두 지우는 일이 없도록, 온전한 파일만 받는다
for (const [table, key] of TABLES) {
  const rows = backup.tables[table];
  if (!Array.isArray(rows) || rows.some((row) => row?.[key] == null)) {
    stop(`백업 파일의 ${table} 자료가 온전하지 않아요. 아무것도 바꾸지 않았어요.`);
  }
}
if (backup.tables.fields.length !== 4 || backup.tables.settings.length !== 1) {
  stop("백업 파일의 분야나 설정이 온전하지 않아요. 아무것도 바꾸지 않았어요.");
}

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

console.log(`백업 시각: ${backup.created_at}`);
for (const [table, key] of TABLES) {
  const rows = backup.tables[table];
  const { data: current, error } = await db.from(table).select(key);
  if (error) throw new Error(`${table} 표를 읽지 못했어요: ${error.message}`);
  const keep = new Set(rows.map((r) => String(r[key])));
  // 분야·설정은 지우지 않는다 (고정 항목)
  const removable = table === "programs" || table === "records" || table === "site_content";
  const toDelete = removable ? current.filter((r) => !keep.has(String(r[key]))).map((r) => r[key]) : [];
  console.log(`- ${table}: 백업 ${rows.length}건으로 덮어쓰기, 백업에 없는 ${toDelete.length}건 삭제`);
}

if (apply) {
  // 자료 창고가 한 번에 처리하므로, 중간에 실패하면 아무것도 바뀌지 않는다
  const { error } = await db.rpc("restore_backup", { p_tables: backup.tables });
  if (error?.code) stop(`되돌리지 못했어요. 자료는 하나도 바뀌지 않았어요: ${error.message}`);
  if (error) stop("연결이 끊겨 결과를 확인하지 못했어요. 관리자 화면에서 자료를 확인한 뒤 다시 실행해 주세요.");
  console.log("되돌리기를 마쳤어요. 관리자 화면에서 아무 항목이나 한 번 저장해야 방문자 화면에 바로 반영돼요. (저장하지 않으면 하루까지 늦어질 수 있어요)");
} else {
  console.log("미리 보기였어요. 실제로 적용하려면 끝에 --apply 를 붙여 다시 실행하세요.");
}
