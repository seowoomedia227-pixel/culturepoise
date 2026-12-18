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

// 분야 이름 (고정). 화면 어디서든 이 목록을 쓴다.
export const FIELD_NAMES: Record<FieldKey, string> = {
  publishing: "도서출판·출판기획",
  craft: "공예·문화예술교육",
  local: "로컬굿즈·로컬콘텐츠 기획",
  ai: "AI 융합 콘텐츠",
};

// 분야마다 네 가지 색 중 하나를 표시 색으로 쓴다 (남색과 주황은 로고 색)
export const FIELD_STYLE: Record<FieldKey, { dot: string; text: string; number: string }> = {
  publishing: { dot: "bg-navy", text: "text-navy", number: "01" },
  craft: { dot: "bg-mustard", text: "text-mustard-deep", number: "02" },
  local: { dot: "bg-forest", text: "text-forest-deep", number: "03" },
  ai: { dot: "bg-clay", text: "text-clay-deep", number: "04" },
};

export const PROGRAM_STATUS_LABEL = {
  active: "운영 중",
  planned: "개발 예정",
} as const;

// 인터넷이 끊겼을 때 안내 문구 (PRD 4번)
export const OFFLINE_MESSAGE = "최신 프로그램 정보를 확인할 수 없습니다";
