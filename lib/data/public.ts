// 방문자 화면용 자료 읽기: 로그인 없는 공개 키(anon)로 '방문자 공개' 자료만 읽는다.
// 관리자 전용 자료는 자료 창고의 접근 규칙(RLS)에서 막히고, 여기서도 공개 자료만 한 번 더 골라 이중으로 막는다.
// 공개 자료만 다루므로 캐시해도 안전하다. 관리자가 자료를 저장하면 'public-content' 태그로 캐시를 갱신한다.
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { FieldKey } from "@/lib/site";

export const PUBLIC_CONTENT_TAG = "public-content";

export type Field = {
  key: FieldKey;
  name: string;
  summary: string;
  intro: string;
};

export type Program = {
  id: string;
  field_key: FieldKey;
  name: string;
  description: string;
  target: string | null;
  capacity: string | null;
  duration: string | null;
  fee: string | null;
  status: "active" | "planned";
  booking_url: string | null;
};

export type CareerRecord = {
  id: string;
  field_key: FieldKey;
  title: string;
  detail: string;
};

function publicClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase 접속 정보가 없습니다. .env.local을 확인하세요.");
  return createClient(url, key, {
    auth: { persistSession: false },
    // 자료 창고의 응답은 저장하지 않는다. 저장은 아래 'use cache' 함수에서만 한다.
    // (응답까지 저장하면, 비공개로 바꾼 자료가 다음 배포 때 옛 응답에서 되살아날 수 있다)
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export async function getFields(): Promise<Field[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CONTENT_TAG);
  const { data, error } = await publicClient()
    .from("fields")
    .select("key, name, summary, intro")
    .order("sort_order");
  if (error) throw new Error(`분야를 불러오지 못했습니다: ${error.message}`);
  return data as Field[];
}

export async function getSiteContent(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CONTENT_TAG);
  const { data, error } = await publicClient()
    .from("site_content")
    .select("key, value")
    .eq("visibility", "public");
  if (error) throw new Error(`소개 문구를 불러오지 못했습니다: ${error.message}`);
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
}

// 방문자 화면용: 캐시해 두고 빠르게 보여 준다
export async function getFieldDetail(key: FieldKey) {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CONTENT_TAG);
  return readFieldDetail(key);
}

// AI 질문용: 캐시 없이 지금 등록된 공개 자료를 읽는다 (화면용 함수도 이것을 쓴다)
export async function readFieldDetail(key: FieldKey) {
  const db = publicClient();
  const [field, programs, records] = await Promise.all([
    db.from("fields").select("key, name, summary, intro").eq("key", key).maybeSingle(),
    db
      .from("programs")
      .select("id, field_key, name, description, target, capacity, duration, fee, status, booking_url")
      .eq("field_key", key)
      .eq("visibility", "public")
      .order("sort_order")
      .order("name") // 순서 번호가 같으면 이름순
      .order("id"),
    db
      .from("records")
      .select("id, field_key, title, detail")
      .eq("field_key", key)
      .eq("visibility", "public")
      .order("sort_order")
      .order("title")
      .order("id"),
  ]);
  const error = field.error ?? programs.error ?? records.error;
  if (error) throw new Error(`분야 자료를 불러오지 못했습니다: ${error.message}`);
  if (!field.data) return null;
  return {
    field: field.data as Field,
    programs: (programs.data ?? []) as Program[],
    records: (records.data ?? []) as CareerRecord[],
  };
}
