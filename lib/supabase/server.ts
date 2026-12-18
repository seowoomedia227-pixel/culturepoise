// 서버에서 '지금 로그인한 사람' 자격으로 자료 창고에 접속한다.
// 공개 키(anon)와 로그인 쿠키만 쓰므로, 자료 창고의 접근 규칙(RLS)이 그대로 적용된다.
import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { AUTH_COOKIE_OPTIONS } from "@/lib/supabase/cookie-options";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  // 로그인 확인 도구가 현재 시각을 읽으므로(만료 확인), 미리 만들어 두지 않고 요청 때마다 처리한다고 Next.js에 알린다
  await io();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookieOptions: AUTH_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // 화면(Server Component)에서는 쿠키를 쓸 수 없다. 로그인 유지 갱신은 proxy.ts가 맡는다.
        }
      },
    },
  });
}
