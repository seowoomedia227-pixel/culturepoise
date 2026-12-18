// 공개 자료 접근 점검: 로그인하지 않은 방문자(anon)가 관리자 전용 자료·설정·통계를 볼 수 없는지 확인한다.
// 실행: node --env-file=.env.local scripts/check-public-access.mjs
// 점검을 위해 서버 전용 키로 '관리자 전용' 시험 자료를 잠깐 넣었다가 지운다. 키 값은 출력하지 않는다.
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  console.error(".env.local에 Supabase 접속 정보가 없습니다.");
  process.exit(1);
}

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const service = createClient(url, serviceKey, { auth: { persistSession: false } });
let failed = 0;
const check = (ok, label) => {
  console.log(`${ok ? "통과" : "실패"} - ${label}`);
  if (!ok) failed++;
};

// 1) 연결 확인
const { data: fields, error: fieldsError } = await anon.from("fields").select("key");
check(!fieldsError && fields?.length === 4, `연결됨: 분야 ${fields?.length ?? 0}개를 읽음`);

// 2) 관리자 전용 시험 자료를 넣고, 방문자에게 보이는지 확인
const marker = `점검용-관리자전용-${Date.now()}`;
const { data: secret, error: insertError } = await service
  .from("programs")
  .insert({ field_key: "craft", name: marker, status: "active", visibility: "admin" })
  .select("id")
  .single();
check(!insertError, "점검용 관리자 전용 자료 넣기");

try {
  for (const table of ["programs", "records", "site_content"]) {
    const { data, error } = await anon.from(table).select("visibility");
    const adminRows = (data ?? []).filter((r) => r.visibility !== "public").length;
    check(!error && adminRows === 0, `${table}: 방문자에게 보이는 관리자 전용 자료 ${adminRows}건 (공개 ${data?.length ?? 0}건)`);
  }
  const { data: found } = await anon.from("programs").select("id").eq("name", marker);
  check((found ?? []).length === 0, "점검용 관리자 전용 프로그램이 방문자에게 안 보임");

  // 3) 설정·통계·사용량은 방문자가 읽을 수 없어야 한다
  for (const table of ["settings", "daily_usage", "feedback_stats", "admins", "login_attempts"]) {
    const { data } = await anon.from(table).select("*");
    check((data ?? []).length === 0, `${table}: 방문자가 읽은 행 ${(data ?? []).length}건`);
  }

  // 4) 방문자는 질문 횟수·평가 함수를 직접 부를 수 없어야 한다
  const { error: rpcError } = await anon.rpc("try_increment_daily_usage", { p_day: "2000-01-01", p_limit: 999 });
  check(Boolean(rpcError), "방문자는 질문 횟수 함수를 직접 부를 수 없음");
  const { error: lockError } = await anon.rpc("begin_login_attempt", { p_key: "test", p_limit: 5, p_lock_seconds: 1 });
  check(Boolean(lockError), "방문자는 로그인 잠금 함수를 직접 부를 수 없음");

  // 5) 방문자는 자료를 고칠 수 없어야 한다
  await anon.from("fields").update({ name: "변조 시도" }).eq("key", "craft");
  const { data: craft } = await service.from("fields").select("name").eq("key", "craft").single();
  check(craft?.name !== "변조 시도", "방문자는 자료를 고칠 수 없음");
} finally {
  if (secret?.id) await service.from("programs").delete().eq("id", secret.id);
}

console.log(failed === 0 ? "\n모든 점검 통과" : `\n실패 ${failed}건`);
process.exit(failed === 0 ? 0 : 1);
