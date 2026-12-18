import { expect, it } from "vitest";
import { faqOf } from "./faq";

it("자주 묻는 질문을 한 줄에 하나씩, 분야별로 5개까지 읽는다", () => {
  const content = { faq_craft: " 하나?\r\n\n둘?\n둘?\n셋?\n넷?\n다섯?\n여섯?", faq_ai: "가".repeat(301) };
  expect(faqOf(content, "craft")).toEqual(["하나?", "둘?", "셋?", "넷?", "다섯?"]);
  expect(faqOf(content, "ai")).toEqual([]);
  expect(faqOf(content, "local")).toEqual([]);
});
