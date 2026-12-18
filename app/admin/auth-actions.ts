"use server";
// 로그인 전에 쓰는 동작: 로그인, 재설정 메일 요청, 재설정 링크 확인.
// 모두 앱 서버가 처리하고 Supabase 접속 주소와 키는 브라우저로 보내지 않는다.
// (브라우저에 키가 있으면 앱을 건너뛰고 비밀번호를 무한정 시도할 수 있기 때문)
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { beginLoginAttempt, clearLoginAttempts } from "@/lib/login-lock";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { message: string; sent?: boolean } | null;

const TRY_LATER = "지금은 처리할 수 없어요. 잠시 뒤 다시 시도해 주세요.";

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  // Vercel은 이 값을 실제 접속 IP로 덮어쓰므로 방문자가 꾸며 낼 수 없다
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    const wait = await beginLoginAttempt(ip);
    if (wait > 0) {
      return { message: `로그인 시도가 너무 많아요. ${Math.ceil(wait / 60)}분 뒤에 다시 시도해 주세요.` };
    }
  } catch {
    return { message: TRY_LATER }; // 횟수를 셀 수 없으면 로그인도 받지 않는다
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    // 이메일과 비밀번호 중 무엇이 틀렸는지는 알려 주지 않는다
    return { message: error.status === 400 ? "이메일 또는 비밀번호가 맞지 않아요." : TRY_LATER };
  }
  await clearLoginAttempts(ip);
  redirect("/admin");
}

export async function requestPasswordReset(_prev: AuthState, form: FormData): Promise<AuthState> {
  // 링크를 다른 기기에서 열어도 되도록, 요청한 브라우저에 확인용 값을 남기지 않는 방식(implicit)을 쓴다
  const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  // 돌아올 주소는 Supabase의 허용 목록에 있는 것만 받아들여진다
  const origin = (await headers()).get("origin") ?? "";
  const { error } = await client.auth.resetPasswordForEmail(String(form.get("email") ?? "").trim(), {
    redirectTo: `${origin}/admin/auth/confirm`,
  });
  // 요청이 너무 잦다는 응답(429)은 등록된 이메일일 때만 올 수 있어, 성공했을 때와 똑같이 안내한다.
  // (등록된 이메일인지 아닌지를 알려 주지 않기 위해. 메일이 안 올 때 할 일은 안내 문구에 있다)
  if (error && error.status !== 429) {
    return { message: "메일을 보내지 못했어요. 이메일 주소를 확인하고 잠시 뒤 다시 시도해 주세요." };
  }
  return { message: "", sent: true };
}

// 메일 링크에 담겨 온 일회용 로그인 정보를 로그인 상태로 바꾼다. 실패하면 false.
// (개발 서버는 동작에 넘긴 글자를 기록에 남기므로, 기록되지 않는 FormData로 받는다)
export async function confirmRecovery(form: FormData): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.setSession({
    access_token: String(form.get("access_token") ?? ""),
    refresh_token: String(form.get("refresh_token") ?? ""),
  });
  return !error;
}
