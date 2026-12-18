// 로그인 반복 실패 제한(화면 쪽): 연속 5번 틀리면 5분 동안 로그인 버튼을 잠근다.
// Supabase 서버도 IP마다 요청 횟수를 제한하므로, 이 잠금은 그 위에 한 겹 더 두는 안내용 장치다.
export const MAX_FAILURES = 5;
export const LOCK_MS = 5 * 60 * 1000;

export type LockState = { failures: number; lockedUntil: number };

export const EMPTY_LOCK: LockState = { failures: 0, lockedUntil: 0 };

// 실패 한 번을 기록한 새 상태를 돌려준다
export function recordFailure(state: LockState, now: number): LockState {
  const failures = state.failures + 1;
  if (failures >= MAX_FAILURES) return { failures: 0, lockedUntil: now + LOCK_MS };
  return { failures, lockedUntil: state.lockedUntil };
}

// 남은 잠금 시간(밀리초). 0이면 잠겨 있지 않다.
export function remainingLock(state: LockState, now: number): number {
  return Math.max(0, state.lockedUntil - now);
}
