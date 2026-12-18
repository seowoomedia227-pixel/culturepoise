// 서버 전용 키로 자료 창고에 접속한다. 접근 규칙(RLS)을 건너뛰므로
// AI 설정 읽기와 횟수 세기에만 쓰고, 방문자에게 보여 줄 자료를 읽는 데는 절대 쓰지 않는다.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("서버 전용 접속 정보가 없습니다.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
