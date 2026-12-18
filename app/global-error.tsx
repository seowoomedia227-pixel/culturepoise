"use client";
// 바탕 틀까지 오류가 났을 때의 마지막 안내 화면. 바탕 틀을 대신하므로 html·body와 스타일을 직접 넣는다.
import "./globals.css";
import { ErrorScreen } from "@/components/ErrorScreen";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ko">
      <body className="bg-paper text-ink">
        <title>화면을 불러오지 못했어요 | 컬처포이즈</title>
        <main className="mx-auto w-full max-w-2xl px-6">
          <ErrorScreen retry={retry} />
        </main>
      </body>
    </html>
  );
}
