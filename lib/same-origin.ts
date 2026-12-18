// 우리 화면에서 보낸 요청인지 확인한다 (다른 사이트가 AI 질문을 대신 보내 한도를 쓰는 것을 막음)
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
