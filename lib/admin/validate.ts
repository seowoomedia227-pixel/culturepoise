// 관리자 입력 검사: 자료 창고에 넣기 전에 값을 정리하고 잘못된 값을 걸러 낸다.
// (자료 창고에도 같은 규칙이 걸려 있어 이중으로 막는다)
import { isFieldKey, type FieldKey } from "@/lib/site";

export type Visibility = "public" | "admin";
export type Status = "active" | "planned";

type Ok<T> = { ok: true; value: T };
type Fail = { ok: false; message: string };
export type Parsed<T> = Ok<T> | Fail;

const MAX_SHORT = 200;
const MAX_LONG = 2000;

// 빈칸이면 null, 아니면 앞뒤 공백을 지운 글
function text(form: FormData, name: string, max: number): string | null {
  const value = String(form.get(name) ?? "").trim();
  if (!value) return null;
  return value.slice(0, max);
}

function visibilityOf(form: FormData): Visibility {
  return form.get("visibility") === "public" ? "public" : "admin";
}

function sortOrderOf(form: FormData): number {
  const n = Number(form.get("sort_order"));
  return Number.isFinite(n) ? Math.max(0, Math.min(9999, Math.round(n))) : 0;
}

function fieldOf(form: FormData): FieldKey | null {
  const value = String(form.get("field_key") ?? "");
  return isFieldKey(value) ? value : null;
}

export type ProgramInput = {
  field_key: FieldKey;
  name: string;
  description: string;
  target: string | null;
  capacity: string | null;
  duration: string | null;
  fee: string | null;
  status: Status;
  visibility: Visibility;
  booking_url: string | null;
  sort_order: number;
};

export function parseProgram(form: FormData): Parsed<ProgramInput> {
  const field_key = fieldOf(form);
  if (!field_key) return { ok: false, message: "분야를 골라 주세요." };
  const name = text(form, "name", MAX_SHORT);
  if (!name) return { ok: false, message: "프로그램 이름을 입력해 주세요." };

  const booking_url = text(form, "booking_url", 500);
  if (booking_url) {
    let url: URL | null = null;
    try {
      url = new URL(booking_url);
    } catch {
      url = null;
    }
    if (!url || url.protocol !== "https:") {
      return { ok: false, message: "예약 링크는 https:// 로 시작하는 주소여야 해요." };
    }
  }

  return {
    ok: true,
    value: {
      field_key,
      name,
      description: text(form, "description", MAX_LONG) ?? "",
      target: text(form, "target", MAX_SHORT),
      capacity: text(form, "capacity", MAX_SHORT),
      duration: text(form, "duration", MAX_SHORT),
      fee: text(form, "fee", MAX_SHORT),
      status: form.get("status") === "active" ? "active" : "planned",
      visibility: visibilityOf(form),
      booking_url,
      sort_order: sortOrderOf(form),
    },
  };
}

export type RecordInput = {
  field_key: FieldKey;
  title: string;
  detail: string;
  visibility: Visibility;
  sort_order: number;
};

export function parseRecord(form: FormData): Parsed<RecordInput> {
  const field_key = fieldOf(form);
  if (!field_key) return { ok: false, message: "분야를 골라 주세요." };
  const title = text(form, "title", MAX_SHORT);
  if (!title) return { ok: false, message: "제목을 입력해 주세요." };
  return {
    ok: true,
    value: {
      field_key,
      title,
      detail: text(form, "detail", MAX_LONG) ?? "",
      visibility: visibilityOf(form),
      sort_order: sortOrderOf(form),
    },
  };
}

export type FieldInput = { key: FieldKey; summary: string; intro: string };

export function parseField(form: FormData): Parsed<FieldInput> {
  const key = fieldOf(form);
  if (!key) return { ok: false, message: "분야를 알 수 없어요." };
  const summary = text(form, "summary", MAX_SHORT);
  if (!summary) return { ok: false, message: "한 줄 소개를 입력해 주세요." };
  return { ok: true, value: { key, summary, intro: text(form, "intro", MAX_LONG) ?? "" } };
}

// 소개 문구는 정해진 항목만 고칠 수 있다
export const SITE_CONTENT_KEYS = ["tagline", "intro", "representative", "highlights", "quote"] as const;
export type SiteContentKey = (typeof SITE_CONTENT_KEYS)[number];

export type SiteContentInput = { key: SiteContentKey; value: string; visibility: Visibility };

export function parseSiteContent(form: FormData): Parsed<SiteContentInput> {
  const key = String(form.get("key") ?? "");
  if (!(SITE_CONTENT_KEYS as readonly string[]).includes(key)) return { ok: false, message: "항목을 알 수 없어요." };
  return {
    ok: true,
    value: { key: key as SiteContentKey, value: text(form, "value", MAX_LONG) ?? "", visibility: visibilityOf(form) },
  };
}

export type SettingsInput = { ai_enabled: boolean; per_browser_daily_limit: number; daily_total_limit: number };

// AI 상담 설정: 잘못된 숫자를 조용히 고치지 않고 다시 입력하게 한다 (비용과 이어지는 값이라서)
export function parseSettings(form: FormData): Parsed<SettingsInput> {
  const whole = (name: string, max: number): number | null => {
    const value = String(form.get(name) ?? "").trim();
    return /^\d{1,6}$/.test(value) && Number(value) >= 1 && Number(value) <= max ? Number(value) : null;
  };
  const enabled = form.get("ai_enabled");
  if (enabled !== "on" && enabled !== "off") return { ok: false, message: "AI 상담을 켤지 끌지 골라 주세요." };
  const perBrowser = whole("per_browser_daily_limit", 1000);
  if (perBrowser === null) return { ok: false, message: "브라우저당 질문 수는 1~1,000 사이 숫자로 적어 주세요." };
  const total = whole("daily_total_limit", 100000);
  if (total === null) return { ok: false, message: "앱 전체 질문 수는 1~100,000 사이 숫자로 적어 주세요." };
  return {
    ok: true,
    value: { ai_enabled: enabled === "on", per_browser_daily_limit: perBrowser, daily_total_limit: total },
  };
}
