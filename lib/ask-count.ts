// 이 브라우저에서 오늘 질문한 횟수. 날짜(한국 시간)와 횟수만 저장한다.
export type AskCount = { day: string; count: number };

// 저장된 값에서 오늘 횟수를 읽는다. 날짜가 바뀌었거나 값이 잘못됐으면 0.
export function countToday(saved: string | null, today: string): number {
  try {
    const value = JSON.parse(saved ?? "") as AskCount;
    return value.day === today && Number.isInteger(value.count) && value.count > 0 ? value.count : 0;
  } catch {
    return 0;
  }
}
