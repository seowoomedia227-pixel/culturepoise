// 관리자 확인: 로그인했는지 + 관리자 목록(admins)에 있는지를 서버에서 매번 확인한다.
// 관리자 화면과 모든 자료 변경 동작은 반드시 이 함수를 거친다.
import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAdmin() {
  const supabase = await createSupabaseServerClient();
  // getUser()는 Supabase 서버에 직접 물어 로그인 정보를 검증한다 (쿠키만 믿지 않는다)
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) return null;
  return { supabase, email: user.email ?? "" };
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
