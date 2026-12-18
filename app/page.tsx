// 첫 화면: 한 줄 소개, 활동 분야 카드 4개, 디지털 명함 링크
import Link from "next/link";
import { getFields, getSiteContent } from "@/lib/data/public";
import { DIGITAL_CARD_URL, FIELD_STYLE } from "@/lib/site";
import { FieldIcon } from "@/components/FieldIcon";

export default async function Home() {
  const [fields, content] = await Promise.all([getFields(), getSiteContent()]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-[#e0662f]">로컬콘텐츠 기획 · 출판 · 공예교육</p>
        <h1 className="mt-2 text-2xl font-bold leading-snug text-[#1f2a5c]">{content.tagline}</h1>
        {content.intro && <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">{content.intro}</p>}
        {content.representative && <p className="mt-4 text-sm text-zinc-500">{content.representative}</p>}
      </section>

      <section aria-labelledby="fields-title">
        <h2 id="fields-title" className="mb-3 text-lg font-bold text-[#1f2a5c]">
          활동 분야
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <li key={field.key}>
              <Link
                href={`/${field.key}`}
                className="flex h-full items-start gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${FIELD_STYLE[field.key].tile}`}>
                  <FieldIcon fieldKey={field.key} className={`size-6 ${FIELD_STYLE[field.key].accent}`} />
                </span>
                <span>
                  <span className="block font-bold text-[#1f2a5c]">{field.name}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-zinc-600">{field.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="text-center">
        <a
          href={DIGITAL_CARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-[#1f2a5c]/20 bg-white px-4 py-2 text-sm font-medium text-[#1f2a5c] hover:bg-zinc-50"
        >
          디지털 명함 보기
          <span aria-hidden>↗</span>
        </a>
      </section>
    </div>
  );
}
