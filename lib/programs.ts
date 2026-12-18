// 프로그램 화면 규칙
import type { Program } from "@/lib/data/public";

// 네이버 예약 버튼은 실제 예약을 받는 프로그램에만 보인다:
// '운영 중'이면서 https로 시작하는 예약 링크가 등록된 경우만 true
export function canBook(program: Pick<Program, "status" | "booking_url">): boolean {
  return program.status === "active" && typeof program.booking_url === "string" && program.booking_url.startsWith("https://");
}
