// 컬처포이즈 로고. 대표가 준 원본 이미지의 좌표와 색을 그대로 옮겼다. 모양과 색을 임의로 바꾸지 않는다.
// 화면 머리(components/Logo.tsx)와 오프라인 안내(app/offline.html/route.ts)가 함께 쓴다.
// 같은 로고 파일은 public/logo.svg에 있고, 앱 아이콘(public/icons, app/apple-icon.png, app/favicon.ico)도 이 로고로 만들었다.
export const LOGO_VIEWBOX = "6 7 574 119";
export const LOGO_NAVY = "#1d2088";
export const LOGO_ORANGE = "#ea5405";

/** 남색 부분: 글자 획 네 개와 가운데 원 */
export const LOGO_NAVY_PATH =
  "M6 28H100V121H75V97H6V72H75V52H6Z" +
  "M156 7H181V28H216V52H122V28H156Z" +
  "M237 28H339V52H324V97H339V121H237V97H251V52H237Z" +
  "M360 74.5a52 51.5 0 1 0 104 0a52 51.5 0 1 0 -104 0Z" +
  "M485 28H580V52H485Z";

/** 주황 부분: 세모 두 개 */
export const LOGO_ORANGE_PATH = "M169 52L216.3 121H121.7Z" + "M532.5 52L580 121H485Z";
