// 질문에 든 전화번호·이메일·주민등록번호·카드/계좌로 보이는 번호를 AI에 보내기 전에 가린다.
const PATTERNS = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, // 이메일
  /(?<!\d)\d{6}[-\s]?[1-8]\d{6}(?!\d)/g, // 주민등록번호
  /(?<!\d)(?:\+?82[-.\s]?)?0?1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/g, // 휴대전화
  /(?<!\d)0\d{1,2}[-.\s)]\s?\d{3,4}[-.\s]?\d{4}(?!\d)/g, // 유선전화
];

// 카드·계좌번호로 보이는 숫자 묶음. 날짜(2026-12-18)까지 가리지 않도록 숫자가 10개 이상일 때만 가린다.
const LONG_NUMBER = /(?<!\d)\d{2,6}(?:[-\s]\d{2,6}){2,3}(?!\d)/g;
const MASK = "[개인정보 삭제됨]";

export function maskPersonalInfo(text: string): { text: string; masked: boolean } {
  let result = text;
  for (const pattern of PATTERNS) result = result.replace(pattern, MASK);
  result = result.replace(LONG_NUMBER, (m) => (m.replace(/\D/g, "").length >= 10 ? MASK : m));
  return { text: result, masked: result !== text };
}
