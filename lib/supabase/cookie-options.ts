// 관리자 로그인 쿠키 설정: 화면의 스크립트가 읽지 못하게 하고(HttpOnly), 공개 주소에서는 암호화된 연결로만 보낸다(Secure).
// 개발 중에는 http 주소(localhost)를 쓰므로 Secure를 끈다.
export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
} as const;
