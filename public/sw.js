// 인터넷이 끊겼을 때 안내 화면을 보여 주는 작은 프로그램(서비스 워커).
// 저장하는 것은 로고가 든 안내 화면 한 장뿐이다. 프로그램 자료, AI 답변, 관리자 화면은 저장하지 않고
// 항상 인터넷에서 새로 받는다.
// 안내 화면(app/offline.html/route.ts)을 고치면 아래 번호를 올려야 새 화면으로 바뀐다.
const CACHE = "cp-offline-2";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("cp-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  // 화면을 여는 요청만 살핀다. 나머지는 브라우저가 평소처럼 처리한다.
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(async () => (await caches.match(OFFLINE_URL, { cacheName: CACHE })) ?? Response.error()),
  );
});
