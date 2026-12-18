"use client";
// 방문자 화면에서 오류가 났을 때: 머리와 하단 연락 버튼은 그대로 두고 본문만 안내로 바꾼다
import { ErrorScreen } from "@/components/ErrorScreen";

export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen retry={retry} />;
}
