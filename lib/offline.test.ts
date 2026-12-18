import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

// public/sw.js를 가짜 브라우저 환경에서 실행해 화면 요청 처리를 꺼낸다
type FetchEvent = { request: { mode: string; url: string }; respondWith: (response: Promise<unknown>) => void };

function loadFetchHandler(fetchMock: () => Promise<unknown>) {
  const handlers: Record<string, (event: FetchEvent) => void> = {};
  const self = { addEventListener: (name: string, fn: (event: FetchEvent) => void) => (handlers[name] = fn) };
  const caches = { match: async (url: string) => `저장된 ${url}` };
  new Function("self", "caches", "fetch", readFileSync("public/sw.js", "utf8"))(self, caches, fetchMock);
  return handlers.fetch;
}

describe("오프라인 처리", () => {
  it("연결되면 새로 받은 화면을, 끊기면 안내 화면을 보여 준다", async () => {
    const open = async (fetchMock: () => Promise<unknown>) => {
      const respondWith = vi.fn();
      loadFetchHandler(fetchMock)({ request: { mode: "navigate", url: "/craft" }, respondWith });
      return respondWith.mock.calls[0][0];
    };
    expect(await open(async () => "새 화면")).toBe("새 화면");
    expect(await open(() => Promise.reject(new Error("끊김")))).toBe("저장된 /offline.html");
  });

  it("자료·AI 요청에는 끼어들지 않는다", () => {
    const respondWith = vi.fn();
    loadFetchHandler(async () => "")({ request: { mode: "cors", url: "/api/ask" }, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
  });
});
