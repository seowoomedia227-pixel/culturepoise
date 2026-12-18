// 홈 화면 설치 정보(PWA): 앱 이름, 아이콘, 색
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "컬처포이즈",
    short_name: "컬처포이즈",
    description: "사람과 지역의 이야기를 발견하고, 교육과 출판, 콘텐츠로 연결하는 컬처포이즈를 소개합니다.",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf7f1",
    theme_color: "#faf7f1",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
