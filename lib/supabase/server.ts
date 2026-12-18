// 서버에서 '지금 로그인한 사람' 자격으로 자료 창고에 접속한다.
// 공개 키(anon)와 로그인 쿠키만 쓰므로, 자료 창고의 접근 규칙(RLS)이 그대로 적용된다.
import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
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
