// 사이트 전체에서 쓰는 고정 정보 (디지털 명함에 이미 공개된 사업용 연락처만 사용한다)

export const SITE_NAME = "컬처포이즈";

export const CONTACTS = {
  phoneDisplay: "010-7926-3123",
  tel: "tel:01079263123",
  sms: "sms:01079263123",
  email: "mailto:woorim1217@nate.com",
  blog: "https://blog.naver.com/daon_0216",
} as const;

export const DIGITAL_CARD_URL = "https://culturepoise-card.woorim1217.workers.dev/";

// 활동 분야 4개 (고정). 주소에 쓰는 이름과 화면 색을 정한다.
export const FIELD_KEYS = ["publishing", "craft", "local", "ai"] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export function isFieldKey(value: string): value is FieldKey {
  return (FIELD_KEYS as readonly string[]).includes(value);
}

// 명함의 파스텔 아이콘 색을 따른다
export const FIELD_STYLE: Record<FieldKey, { tile: string; accent: string }> = {
  publishing: { tile: "bg-[#fde8ec]", accent: "text-[#c2415d]" },
  craft: { tile: "bg-[#fff4d6]", accent: "text-[#b7791f]" },
  local: { tile: "bg-[#dff3ea]", accent: "text-[#2f7d57]" },
  ai: { tile: "bg-[#e3efff]", accent: "text-[#2f5fb3]" },
};

export const PROGRAM_STATUS_LABEL = {
  active: "운영 중",
  planned: "개발 예정",
} as const;
