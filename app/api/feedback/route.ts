// '답변이 틀렸어요' 평가: 질문 내용 없이 분야·날짜별 건수만 1 올린다
import { isSameOrigin } from "@/lib/same-origin";
import { isFieldKey } from "@/lib/site";
import { kstDay } from "@/lib/kst";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null);
  const field = String(body?.field ?? "");
  if (!isFieldKey(field)) return Response.json({ error: "invalid" }, { status: 400 });

  const { error } = await createServiceClient().rpc("increment_feedback", { p_field: field, p_day: kstDay() });
  if (error) return Response.json({ error: "failed" }, { status: 500 });
  return Response.json({ ok: true });
}
