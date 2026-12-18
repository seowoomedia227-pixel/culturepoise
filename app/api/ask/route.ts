// AI 질문 받기. GET: 질문창을 열 수 있는지 확인, POST: 질문하고 답 받기
import { connection } from "next/server";
import { askAI } from "@/lib/ai/ask";
import { getAskStatus, takeQuestion } from "@/lib/ai/limits";
import { MAX_QUESTION_LENGTH } from "@/lib/ai/types";
import { isSameOrigin } from "@/lib/same-origin";
import { isFieldKey } from "@/lib/site";

const headers = { "Cache-Control": "no-store" };
const unavailable = () => Response.json({ error: "unavailable" }, { status: 503, headers });

export async function GET() {
  await connection(); // 미리 만들어 두지 않고 요청할 때마다 확인한다
  try {
    return Response.json(await getAskStatus(), { headers });
  } catch {
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "forbidden" }, { status: 403, headers });

  const body = await request.json().catch(() => null);
  const field = String(body?.field ?? "");
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  // 잘못된 질문이 하루 횟수를 쓰지 않도록, 횟수를 세기 전에 먼저 거른다
  if (!isFieldKey(field) || !question || question.length > MAX_QUESTION_LENGTH) {
    return Response.json({ error: "invalid" }, { status: 400, headers });
  }

  try {
    if (!(await takeQuestion())) return unavailable();
    return Response.json(await askAI(field, question), { headers });
  } catch (error) {
    // 질문 내용은 빼고 오류 종류만 남긴다
    const status = (error as { status?: number })?.status;
    console.error("AI 질문 처리 실패", status ?? (error as Error)?.name ?? "알 수 없음");
    return unavailable();
  }
}
