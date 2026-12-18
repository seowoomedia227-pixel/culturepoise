// 서버와 질문창이 함께 쓰는 약속
export const MAX_QUESTION_LENGTH = 300;

export type AskAnswer = {
  answer: string;
  booking: { name: string; url: string } | null; // 네이버 예약 링크 안내
  guide: "none" | "contact" | "blog"; // 연락처 또는 블로그 안내
  privacyNotice: boolean; // 질문에 개인정보가 있었는지
};

export type AskStatus = { available: boolean; limit: number };
