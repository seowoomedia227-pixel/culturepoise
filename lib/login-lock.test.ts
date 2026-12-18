import { describe, expect, it } from "vitest";
import { EMPTY_LOCK, LOCK_MS, MAX_FAILURES, recordFailure, remainingLock } from "./login-lock";

describe("로그인 반복 실패 제한", () => {
  it("4번 틀릴 때까지는 잠기지 않는다", () => {
    let s = EMPTY_LOCK;
    for (let i = 0; i < MAX_FAILURES - 1; i++) s = recordFailure(s, 1000);
    expect(remainingLock(s, 1000)).toBe(0);
  });

  it("5번째로 틀리면 5분 동안 잠기고, 5분이 지나면 풀린다", () => {
    let s = EMPTY_LOCK;
    for (let i = 0; i < MAX_FAILURES; i++) s = recordFailure(s, 1000);
    expect(remainingLock(s, 1000)).toBe(LOCK_MS);
    expect(remainingLock(s, 1000 + LOCK_MS)).toBe(0);
  });
});
