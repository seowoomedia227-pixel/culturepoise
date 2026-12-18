// 인터넷이 끊겼을 때 보여 줄 안내 화면. public/sw.js가 설치될 때 이 화면 하나만 저장해 둔다.
// 인터넷 없이도 열려야 하므로 글꼴·이미지·스타일 파일을 따로 부르지 않고 한 장에 모두 담는다.
// 프로그램 정보는 넣지 않는다(옛 정보를 보여 주지 않기 위해).
// 이 화면을 고치면 public/sw.js의 CACHE 번호도 올린다.
import { CONTACTS, OFFLINE_MESSAGE } from "@/lib/site";

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#faf7f1">
<meta name="robots" content="noindex">
<title>인터넷 연결 안 됨 | 컬처포이즈</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #faf7f1; color: #23252f; font-family: system-ui, "Malgun Gothic", sans-serif; word-break: keep-all; }
  .band { display: flex; height: 4px; }
  .band i { flex: 1; }
  .wrap { max-width: 42rem; margin: 0 auto; padding: 16px 24px 48px; }
  .logo { display: flex; align-items: center; gap: 10px; color: #1f2a5c; font: 700 18px "Nanum Myeongjo", Batang, serif; }
  h1 { margin: 72px 0 0; color: #1f2a5c; font: 700 24px/1.5 "Nanum Myeongjo", Batang, serif; }
  p { margin: 16px 0 0; color: #6f6a5f; font-size: 15px; line-height: 1.8; }
  .buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 28px; }
  a { padding: 10px 18px; border: 1px solid #1f2a5c; color: #1f2a5c; font-size: 14px; font-weight: 600; text-decoration: none; }
  a.main { background: #1f2a5c; color: #fff; }
</style>
</head>
<body>
<div class="band"><i style="background:#1f2a5c"></i><i style="background:#e9b824"></i><i style="background:#3f9a6b"></i><i style="background:#e0662f"></i></div>
<div class="wrap">
  <div class="logo">
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#e9b824" d="M0 0h8v8H0z"/><path fill="#1f2a5c" d="M10 0h8v8h-8z"/><path fill="#3f9a6b" d="M0 10h8v8H0z"/><path fill="#e0662f" d="M10 10h8v8h-8z"/></svg>
    컬처포이즈
  </div>
  <main>
    <h1>${OFFLINE_MESSAGE}</h1>
    <p>인터넷 연결을 확인한 뒤 다시 시도해 주세요. 전화와 문자는 인터넷 없이도 이용하실 수 있어요.</p>
    <div class="buttons">
      <a class="main" href="">다시 시도</a>
      <a href="${CONTACTS.tel}">전화</a>
      <a href="${CONTACTS.sms}">문자</a>
    </div>
  </main>
</div>
<script>addEventListener("online", function () { location.reload(); });</script>
</body>
</html>`;

export function GET() {
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
