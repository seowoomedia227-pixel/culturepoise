// 관리자 전용 자료가 방문자 화면과 AI로 나가지 않는지 확인한다.
// 자료 창고의 잠금(RLS)이 풀린 최악의 경우를 흉내 내, 앱 코드의 필터만으로도 막히는지 본다.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { askAI } from "@/lib/ai/ask";
import { getFieldDetail, getSiteContent } from "./public";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

const program = { field_key: "craft", description: "", target: null, capacity: null, duration: null, fee: null, status: "active", booking_url: null };
const TABLES: Record<string, Record<string, unknown>[]> = {
  fields: [{ key: "craft", name: "공예", summary: "", intro: "" }],
  programs: [
    { ...program, id: "1", name: "공개 체험", visibility: "public" },
    { ...program, id: "2", name: "비밀 체험", visibility: "admin" },
  ],
  records: [
    { id: "3", field_key: "craft", title: "공개 이력", detail: "", visibility: "public" },
    { id: "4", field_key: "craft", title: "비밀 이력", detail: "", visibility: "admin" },
  ],
  site_content: [
    { key: "tagline", value: "공개 문구", visibility: "public" },
    { key: "intro", value: "비밀 문구", visibility: "admin" },
  ],
};
let sentToAI = "";

// 가짜 서버: 앱이 요청한 조건(칸=eq.값)만 그대로 적용해 돌려준다
async function fakeFetch(input: RequestInfo | URL, init?: RequestInit) {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.hostname === "api.openai.com") {
    sentToAI = String(init?.body);
    const text = JSON.stringify({ answer: "안내해 드릴게요.", guide: "none", program: null });
    return Response.json({ output: [{ type: "message", content: [{ type: "output_text", text }] }] });
  }
  const conditions = [...url.searchParams].filter(([, value]) => value.startsWith("eq."));
  const rows = TABLES[url.pathname.split("/").pop()!];
  return Response.json(rows.filter((row) => conditions.every(([key, value]) => row[key] === value.slice(3))));
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://db.example");
  vi.stubEnv("SUPABASE_ANON_KEY", "test");
  vi.stubEnv("OPENAI_API_KEY", "test");
  vi.stubGlobal("fetch", fakeFetch);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("방문자 화면용 자료에는 공개 자료만 들어간다", async () => {
  const shown = JSON.stringify([await getFieldDetail("craft"), await getSiteContent()]);
  for (const name of ["공개 체험", "공개 이력", "공개 문구"]) expect(shown).toContain(name);
  expect(shown).not.toContain("비밀");
});

it("AI에 보내는 내용에는 관리자 전용 자료가 없다", async () => {
  await askAI("craft", "어떤 체험이 있나요?");
  expect(sentToAI).toContain("공개 체험");
  expect(sentToAI).toContain("공개 이력");
  expect(sentToAI).not.toContain("비밀");
});
