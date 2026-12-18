// 관리자 계정 등록 (처음 한 번만 실행)
// 사용법: npm run admin:create -- 대표이메일@example.com
// - 비밀번호 없이 계정을 만들고 관리자 목록(admins)에 올린다.
// - 비밀번호는 대표가 로그인 화면의 '비밀번호를 잊으셨나요?'로 메일을 받아 직접 정한다.
//   (비밀번호가 채팅·명령어·파일 어디에도 남지 않게 하기 위해서)
import { createClient } from "@supabase/supabase-js";

const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("관리자 이메일을 함께 적어 주세요. 예: npm run admin:create -- name@example.com");
  process.exit(1);
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// 이미 관리자가 있으면 더 만들지 않는다 (관리자는 1명)
const { count } = await db.from("admins").select("user_id", { count: "exact", head: true });
if ((count ?? 0) > 0) {
  console.error("이미 관리자가 등록되어 있어요. 관리자는 1명만 둘 수 있어요.");
  process.exit(1);
}

const { data, error } = await db.auth.admin.createUser({ email, email_confirm: true });
if (error) {
  console.error("계정을 만들지 못했어요:", error.message);
  process.exit(1);
}

const { error: adminError } = await db.from("admins").insert({ user_id: data.user.id });
if (adminError) {
  await db.auth.admin.deleteUser(data.user.id);
  console.error("관리자 목록에 올리지 못해 계정을 되돌렸어요:", adminError.message);
  process.exit(1);
}

console.log("관리자 계정을 만들었어요.");
console.log("다음 단계: http://localhost:3000/admin/forgot 에서 같은 이메일을 넣고, 받은 메일의 링크로 비밀번호를 정해 주세요.");
