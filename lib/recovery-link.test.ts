import { describe, expect, it } from "vitest";
import { parseRecoveryHash } from "./recovery-link";

describe("재설정 링크 읽기", () => {
  it("재설정용 링크의 로그인 정보를 읽는다", () => {
    expect(parseRecoveryHash("#access_token=a&refresh_token=b&type=recovery")).toEqual({
      access_token: "a",
      refresh_token: "b",
    });
  });

  it("만료 안내·다른 용도·빈 링크는 거절한다", () => {
    expect(parseRecoveryHash("#error=access_denied&error_code=otp_expired")).toBeNull();
    expect(parseRecoveryHash("#access_token=a&refresh_token=b&type=signup")).toBeNull();
    expect(parseRecoveryHash("")).toBeNull();
  });
});
