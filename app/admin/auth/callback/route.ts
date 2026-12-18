// 비밀번호 재설정 메일의 링크를 눌렀을 때 도착하는 곳: 메일의 일회용 코드를 로그인 상태로 바꾼 뒤 다음 화면으로 보낸다.
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeAdminPath } from "@/lib/admin/validate";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeAdminPath(request.nextUrl.searchParams.get("next"));

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.redirect(new URL("/admin/login?link=expired", request.url));
}
