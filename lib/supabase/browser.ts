// 브라우저에서 로그인·비밀번호 재설정을 할 때 쓰는 접속 도구.
// 로그인 요청이 방문자 기기에서 바로 Supabase로 가므로, Supabase의 '반복 실패 제한'이 기기(IP)마다 적용된다.
"use client";
import { createBrowserClient } from "@supabase/ssr";

export function createSupabaseBrowserClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
