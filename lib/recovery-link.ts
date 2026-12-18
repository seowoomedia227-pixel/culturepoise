// 재설정 메일 링크의 # 뒤에 담겨 오는 일회용 로그인 정보를 읽는다. 재설정용이 아니거나 빠진 값이 있으면 null.
export function parseRecoveryHash(hash: string): { access_token: string; refresh_token: string } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (params.get("type") !== "recovery" || !access_token || !refresh_token) return null;
  return { access_token, refresh_token };
}
