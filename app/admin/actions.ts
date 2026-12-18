"use server";
// 관리자 저장·삭제 동작. 모든 동작이 ① requireAdmin()으로 관리자인지 다시 확인하고
// ② 로그인한 관리자 자격으로 저장한다(자료 창고 접근 규칙도 한 번 더 확인).
// 저장 후 방문자 화면 캐시를 바로 갱신해, 고친 내용이 방문자 화면에 곧바로 보이게 한다.
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { askAI } from "@/lib/ai/ask";
import { MAX_QUESTION_LENGTH, type AskAnswer } from "@/lib/ai/types";
import { PUBLIC_CONTENT_TAG } from "@/lib/data/public";
import { isFieldKey } from "@/lib/site";
import { parseField, parseProgram, parseRecord, parseSettings, parseSiteContent } from "@/lib/admin/validate";

export type ActionResult = { ok: boolean; message: string } | null;

const SAVED: ActionResult = { ok: true, message: "저장했어요. 방문자 화면에도 반영됐어요." };
// 고치려던 자료가 그사이 지워졌을 때 (다른 탭에서 삭제, 백업 복구 등)
const GONE: ActionResult = {
  ok: false,
  message: "이미 지워진 자료라 저장하지 못했어요. 쓰던 내용을 복사해 두고, 새로고침한 뒤 새로 추가해 주세요.",
};
const FAILED = (what: string): ActionResult => ({ ok: false, message: `${what}에 실패했어요. 잠시 뒤 다시 시도해 주세요.` });

function idOf(form: FormData): string | null {
  const id = String(form.get("id") ?? "");
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

export async function saveProgram(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseProgram(form);
  if (!parsed.ok) return parsed;
  const id = idOf(form);
  const { data, error } = id
    ? await supabase.from("programs").update(parsed.value).eq("id", id).select("id")
    : await supabase.from("programs").insert(parsed.value).select("id");
  if (error) return FAILED("저장");
  updateTag(PUBLIC_CONTENT_TAG);
  if (data.length === 0) return GONE;
  return SAVED;
}

export async function deleteProgram(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = idOf(form);
  if (!id) return FAILED("삭제");
  const { error } = await supabase.from("programs").delete().eq("id", id);
  if (error) return FAILED("삭제");
  updateTag(PUBLIC_CONTENT_TAG);
  return { ok: true, message: "삭제했어요." };
}

export async function saveRecord(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseRecord(form);
  if (!parsed.ok) return parsed;
  const id = idOf(form);
  const { data, error } = id
    ? await supabase.from("records").update(parsed.value).eq("id", id).select("id")
    : await supabase.from("records").insert(parsed.value).select("id");
  if (error) return FAILED("저장");
  updateTag(PUBLIC_CONTENT_TAG);
  if (data.length === 0) return GONE;
  return SAVED;
}

export async function deleteRecord(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const id = idOf(form);
  if (!id) return FAILED("삭제");
  const { error } = await supabase.from("records").delete().eq("id", id);
  if (error) return FAILED("삭제");
  updateTag(PUBLIC_CONTENT_TAG);
  return { ok: true, message: "삭제했어요." };
}

export async function saveField(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseField(form);
  if (!parsed.ok) return parsed;
  const { key, ...rest } = parsed.value;
  const { data, error } = await supabase.from("fields").update(rest).eq("key", key).select("key");
  if (error || data.length === 0) return FAILED("저장");
  updateTag(PUBLIC_CONTENT_TAG);
  return SAVED;
}

export async function saveSiteContent(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseSiteContent(form);
  if (!parsed.ok) return parsed;
  const { error } = await supabase.from("site_content").upsert(parsed.value);
  if (error) return FAILED("저장");
  updateTag(PUBLIC_CONTENT_TAG);
  return SAVED;
}

export async function saveSettings(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseSettings(form);
  if (!parsed.ok) return parsed;
  const { data, error } = await supabase.from("settings").update(parsed.value).eq("id", 1).select("id");
  if (error || data.length === 0) return FAILED("저장");
  refresh(); // 설정은 캐시하지 않으므로 관리자 화면만 새로 읽는다
  return { ok: true, message: "저장했어요. 방문자가 질문창을 새로 열 때부터 적용돼요." };
}

export type TestResult = { ok: true; result: AskAnswer & { question: string } } | { ok: false; message: string } | null;

// 테스트 질문: 방문자와 같은 처리로 답한다. 방문자 몫이 줄지 않도록 앱 전체 하루 횟수에는 넣지 않고,
// 답변을 고친 뒤 공개하기 전에 점검할 수 있도록 AI 상담이 꺼져 있어도 쓸 수 있다.
export async function testQuestion(_prev: TestResult, form: FormData): Promise<TestResult> {
  await requireAdmin();
  const field = String(form.get("field_key") ?? "");
  const question = String(form.get("question") ?? "").trim();
  if (!isFieldKey(field)) return { ok: false, message: "분야를 골라 주세요." };
  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return { ok: false, message: `질문을 ${MAX_QUESTION_LENGTH}자 이내로 적어 주세요.` };
  }
  try {
    return { ok: true, result: { ...(await askAI(field, question)), question } };
  } catch {
    return { ok: false, message: "AI가 답하지 못했어요. OpenAI 사용 한도나 키에 문제가 없는지 확인해 주세요." };
  }
}

export async function changePassword(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < 10) return { ok: false, message: "비밀번호는 10자 이상으로 정해 주세요." };
  if (password !== confirm) return { ok: false, message: "두 칸의 비밀번호가 서로 달라요." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: "비밀번호를 바꾸지 못했어요. 더 길고 다른 비밀번호로 시도해 주세요." };
  return { ok: true, message: "비밀번호를 바꿨어요." };
}

export async function signOut() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
