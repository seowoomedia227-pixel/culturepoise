// 테스트 설정: 코드에서 쓰는 '@/' 경로를 테스트에서도 알아보게 한다
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
});
