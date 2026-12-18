// 본문 안에 놓는 연락 버튼 4개 (AI를 쓸 수 없을 때, 문의가 필요할 때)
import { CONTACTS } from "@/lib/site";

const buttonClass =
  "inline-flex items-center justify-center border border-navy/30 bg-white px-3 py-2 text-sm font-semibold text-navy hover:border-navy";

export function ContactButtons() {
  return (
    <div className="grid max-w-sm grid-cols-4 gap-2">
      <a href={CONTACTS.tel} className={buttonClass}>
        전화
      </a>
      <a href={CONTACTS.sms} className={buttonClass}>
        문자
      </a>
      <a href={CONTACTS.email} className={buttonClass}>
        이메일
      </a>
      <BlogButton />
    </div>
  );
}

export function BlogButton() {
  return (
    <a href={CONTACTS.blog} target="_blank" rel="noopener noreferrer" className={buttonClass}>
      블로그
    </a>
  );
}
