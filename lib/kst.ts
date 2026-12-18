// 한국 시간 기준 날짜("2026-12-18"). 질문 횟수는 한국 시간 자정에 새로 센다.
export function kstDay(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
