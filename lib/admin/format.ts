// 관리자 화면 날짜 표시: 한국 시간 기준 "2026. 12. 18."
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" }).format(new Date(value));
}
