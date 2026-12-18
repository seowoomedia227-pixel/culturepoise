// 브라우저에서 로그인·비밀번호 재설정을 할 때 쓰는 접속 도구.
// 로그인 요청이 방문자 기기에서 바로 Supabase로 가므로, Supabase의 '반복 실패 제한'이 기기(IP)마다 적용된다.
"use client";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export function createSupabaseBrowserClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

// 비밀번호 재설정 메일 요청 전용. 링크를 다른 기기에서 열어도 되도록, 요청한 브라우저에 확인용 값을 남기지 않는 방식(implicit)을 쓴다.
export function requestPasswordReset(email: string) {
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin/auth/confirm` });
}
