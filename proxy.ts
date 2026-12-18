// 관리자 주소(/admin)에서만 동작한다. 방문자 화면에는 영향이 없다.
// ① 로그인 유지 쿠키를 갱신하고 ② 로그인하지 않았으면 로그인 화면으로 보낸다.
// (1차 확인일 뿐이다. 실제 권한 확인은 각 화면과 저장 동작의 requireAdmin()이 다시 한다.)
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { AUTH_COOKIE_OPTIONS } from "@/lib/supabase/cookie-options";

// 로그인 없이 열려야 하는 관리자 주소
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot", "/admin/auth/confirm"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookieOptions: AUTH_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
  if (!user && !isPublic) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // 관리자 화면은 검색 엔진에 올리지 않고, 어디에도 캐시하지 않는다
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
