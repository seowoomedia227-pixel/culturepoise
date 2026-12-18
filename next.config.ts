import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 자료를 미리 불러와 화면을 빠르게 여는 설정 (저장하면 캐시를 바로 갱신한다)
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
