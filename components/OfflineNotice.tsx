"use client";
// 화면을 보는 중에 인터넷이 끊기면 머리 아래에 안내를 띄운다.
// 처음 열 때 오프라인 안내 화면을 저장하는 서비스 워커(public/sw.js)도 여기서 등록한다.
import { useEffect, useSyncExternalStore } from "react";
import { OFFLINE_MESSAGE } from "@/lib/site";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function OfflineNotice() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
      // 등록하지 못해도 화면은 그대로 쓸 수 있다
    });
  }, []);

  return (
    <div role="status">
      {!online && (
        <p className="bg-navy text-balance break-keep px-6 py-2.5 text-center text-sm text-white">
          인터넷이 끊겼어요. {OFFLINE_MESSAGE}
        </p>
      )}
    </div>
  );
}
