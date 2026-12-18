// 로그인 반복 실패 제한(서버): 비밀번호를 확인하기 전에 자료 창고에서 시도 횟수를 센다.
// 한 곳(IP)에서 5번, 여러 곳을 합쳐 30번 틀리면 5분 동안 잠근다. 로그인에 성공하면 처음부터 다시 센다.
// 잠겨 있어도 '비밀번호를 잊으셨나요?' 메일로는 들어올 수 있어, 남이 일부러 잠가도 대표가 막히지 않는다.
import "server-only";
import { createHmac } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/service";

const LOCK_SECONDS = 5 * 60;
const PER_IP = 5;
const TOTAL = 30;
const TOTAL_KEY = "all";

// IP 주소를 그대로 저장하지 않도록 서버만 아는 값으로 바꿔 쓴다
function ipKey(ip: string): string {
  return `ip:${createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(ip).digest("hex").slice(0, 32)}`;
}

// 시도해도 되면 0, 잠겨 있으면 남은 초
export async function beginLoginAttempt(ip: string): Promise<number> {
  const db = createServiceClient();
  for (const [p_key, p_limit] of [
    [ipKey(ip), PER_IP],
    [TOTAL_KEY, TOTAL],
  ] as const) {
    const { data, error } = await db.rpc("begin_login_attempt", { p_key, p_limit, p_lock_seconds: LOCK_SECONDS });
    if (error) throw new Error("로그인 시도 횟수를 확인하지 못했습니다.");
    if (data > 0) return data;
  }
  return 0;
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  await createServiceClient().from("login_attempts").delete().in("key", [ipKey(ip), TOTAL_KEY]);
}
