// 첫 화면: 잡지 표지처럼 — 큰 명조 소개, 대표 숫자 띠, 번호 붙은 활동 분야 목차, 디지털 명함 링크
import Link from "next/link";
import { getFields, getSiteContent } from "@/lib/data/public";
import { DIGITAL_CARD_URL, FIELD_STYLE } from "@/lib/site";

// "숫자|설명" 줄들을 숫자 띠 항목으로 바꾼다
function parseHighlights(text: string | undefined) {
  return (text ?? "")
    .split("\n")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter(([value, label]) => value && label)
    .map(([value, label]) => ({ value, label }));
}

export default async function Home() {
  const [fields, content] = await Promise.all([getFields(), getSiteContent()]);
  const highlights = parseHighlights(content.highlights);

  return (
    <div className="space-y-14">
      {/* 표지 */}
      <section className="rise">
        <p className="kicker">Local Content · Publishing · Craft</p>
        <h1 className="mt-5 font-serif text-[1.9rem] font-bold leading-[1.35] tracking-tight text-navy sm:text-[2.3rem]">
          {content.tagline}
        </h1>
        {content.intro && <p className="mt-6 text-[15px] leading-[1.9] text-muted">{content.intro}</p>}
        {content.representative && (
          <p className="mt-6 flex items-center gap-3 text-sm text-ink">
            <span className="h-px w-8 bg-ink/40" aria-hidden />
            {content.representative}
          </p>
        )}
      </section>

      {/* 대표 숫자 띠 */}
      {highlights.length > 0 && (
        <section aria-label="대표 이력" className="rise rise-2 border-y border-rule py-6">
          <dl className="grid grid-cols-3 divide-x divide-rule text-center">
            {highlights.map(({ value, label }) => (
              <div key={label} className="px-2">
                <dt className="sr-only">{label}</dt>
                <dd className="font-serif text-2xl font-bold text-navy sm:text-3xl">{value}</dd>
                <dd className="mt-1 text-xs tracking-wide text-muted">{label}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* 활동 분야 목차 */}
      <section aria-labelledby="fields-title" className="rise rise-3">
        <div className="flex items-baseline justify-between">
          <h2 id="fields-title" className="font-serif text-xl font-bold text-navy">
            활동 분야
          </h2>
          <span className="kicker text-muted!">Contents</span>
        </div>
        <ol className="mt-5 border-t border-ink/80">
          {fields.map((field) => {
            const style = FIELD_STYLE[field.key];
            return (
              <li key={field.key} className="border-b border-rule">
                <Link href={`/${field.key}`} className="group -mx-3 flex items-start gap-5 px-3 py-6 transition-colors hover:bg-paper-deep/70">
                  <span className={`font-serif text-sm font-bold tabular-nums ${style.text}`}>{style.number}</span>
                  <span className="flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`size-1.5 rounded-full ${style.dot}`} aria-hidden />
                      <span className="font-serif text-lg font-bold text-ink group-hover:text-navy">{field.name}</span>
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-muted">{field.summary}</span>
                  </span>
                  <span
                    className="mt-1 text-muted transition-transform group-hover:translate-x-1 group-hover:text-navy"
                    aria-hidden
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 인용문: 컬처포이즈가 일하는 방식 (대표 소개글을 요약한 문장) */}
      <figure className="py-2 text-center">
        <span className="block font-serif text-5xl leading-none text-mustard" aria-hidden>
          “
        </span>
        <blockquote className="mx-auto -mt-2 max-w-md font-serif text-xl leading-[1.7] text-navy">
          책을 쓰고, 공예를 가르치고,
          <br />
          지역의 이야기를 기록합니다.
        </blockquote>
        <figcaption className="mt-4 text-xs tracking-[0.18em] text-muted">— 박향미</figcaption>
      </figure>

      {/* 디지털 명함 */}
      <section className="bg-navy px-6 py-8 text-center text-white">
        <p className="font-serif text-base">연락처를 저장해 두시겠어요?</p>
        <a
          href={DIGITAL_CARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 border-b border-mustard pb-0.5 text-sm font-semibold text-mustard hover:opacity-80"
        >
          디지털 명함 보기 <span aria-hidden>↗</span>
        </a>
      </section>
    </div>
  );
}
