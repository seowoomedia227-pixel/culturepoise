// 분야 상세 화면 본문: 잡지 기사처럼 — 번호·분야 이름, 소개, 이력, 프로그램(운영 중 / 개발 예정, 예약 링크)
// 분야는 4개로 고정이라 주소도 4개(/publishing, /craft, /local, /ai)만 만든다. 그 밖의 주소는 404가 된다.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFieldDetail, getSiteContent, type Program } from "@/lib/data/public";
import { FIELD_KEYS, FIELD_NAMES, FIELD_STYLE, PROGRAM_STATUS_LABEL, type FieldKey } from "@/lib/site";
import { faqOf } from "@/lib/faq";
import { canBook } from "@/lib/programs";
import { AskBox } from "@/components/AskBox";

export async function fieldMetadata(fieldKey: FieldKey): Promise<Metadata> {
  const detail = await getFieldDetail(fieldKey);
  return detail ? { title: detail.field.name, description: detail.field.summary } : {};
}

// 화면 전체: 목차로 돌아가는 링크 + 기사 본문
export function FieldPage({ fieldKey }: { fieldKey: FieldKey }) {
  return (
    <div className="space-y-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs tracking-wide text-muted hover:text-ink">
        <span aria-hidden>←</span> 활동 분야 목차
      </Link>
      <FieldArticle fieldKey={fieldKey} />
    </div>
  );
}

export async function FieldArticle({ fieldKey }: { fieldKey: FieldKey }) {
  const [detail, content] = await Promise.all([getFieldDetail(fieldKey), getSiteContent()]);
  if (!detail) notFound();
  const { field, programs, records } = detail;
  const style = FIELD_STYLE[field.key];
  const faq = faqOf(content, field.key, [...programs.map((p) => p.name), ...records.map((r) => r.title)]);

  return (
    <article className="space-y-14">
      <header className="rise relative">
        {/* 잡지 장 번호처럼 크게 깔리는 숫자 */}
        <span
          className={`pointer-events-none absolute -top-6 right-0 font-serif text-[7rem] font-bold leading-none opacity-[0.08] select-none ${style.text}`}
          aria-hidden
        >
          {style.number}
        </span>
        <p className="flex items-center gap-2">
          <span className={`font-serif text-sm font-bold tabular-nums ${style.text}`}>{style.number}</span>
          <span className="h-px w-6 bg-rule" aria-hidden />
          <span className="kicker text-muted!">Field</span>
        </p>
        <h1 className="relative mt-4 font-serif text-[2rem] font-bold leading-tight tracking-tight text-navy">{field.name}</h1>
        <p className="mt-4 whitespace-pre-line font-serif text-lg leading-relaxed text-ink">{field.summary}</p>
        {field.intro && (
          <p className={`mt-6 whitespace-pre-line border-l-2 pl-4 text-[15px] leading-[1.9] text-muted ${borderColor(field.key)}`}>
            {field.intro}
          </p>
        )}
      </header>

      {records.length > 0 && (
        <section aria-labelledby="records-title">
          <SectionTitle id="records-title" title="이력" kicker="Record" />
          <ul className="mt-4">
            {records.map((record) => (
              <li key={record.id} className="border-b border-rule py-5">
                <p className="font-serif text-base font-bold text-ink">{record.title}</p>
                {record.detail && <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">{record.detail}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="programs-title">
        <SectionTitle id="programs-title" title="프로그램" kicker="Program" />
        {programs.length === 0 ? (
          <p className="mt-4 border-b border-rule py-5 text-sm text-muted">
            등록된 프로그램이 아직 없습니다. 궁금한 점은 아래 연락처로 문의해 주세요.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ask-title">
        <SectionTitle id="ask-title" title="AI에게 물어보기" kicker="Ask" />
        <AskBox field={field.key} faq={faq} />
      </section>

      <NextField current={field.key} />
    </article>
  );
}

// 글 끝의 '다음 분야' 링크: 잡지를 넘기듯 네 분야를 차례로 둘러볼 수 있게 한다
function NextField({ current }: { current: FieldKey }) {
  const next = FIELD_KEYS[(FIELD_KEYS.indexOf(current) + 1) % FIELD_KEYS.length];
  const style = FIELD_STYLE[next];
  return (
    <Link href={`/${next}`} className="group block border-t border-ink/80 pt-5">
      <span className="kicker text-muted!">Next</span>
      <span className="mt-2 flex items-center justify-between gap-4">
        <span className="font-serif text-lg font-bold text-ink group-hover:text-navy">
          <span className={`mr-2 text-sm tabular-nums ${style.text}`}>{style.number}</span>
          {FIELD_NAMES[next]}
        </span>
        <span className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-navy" aria-hidden>
          →
        </span>
      </span>
    </Link>
  );
}

function borderColor(key: keyof typeof FIELD_STYLE) {
  return { publishing: "border-navy", craft: "border-mustard", local: "border-forest", ai: "border-clay" }[key];
}

function SectionTitle({ id, title, kicker }: { id: string; title: string; kicker: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-ink/80 pb-3">
      <h2 id={id} className="font-serif text-xl font-bold text-navy">
        {title}
      </h2>
      <span className="kicker text-muted!">{kicker}</span>
    </div>
  );
}

function ProgramCard({ program }: { program: Program }) {
  const isActive = program.status === "active";
  const showBooking = canBook(program);
  const details = [
    ["대상", program.target],
    ["인원", program.capacity],
    ["소요 시간", program.duration],
    ["수강료", program.fee],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <li className="border border-rule bg-white/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-serif text-lg font-bold text-ink">{program.name}</h3>
        <span
          className={`shrink-0 border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${
            isActive ? "border-forest/50 text-forest-deep" : "border-clay/50 text-clay-deep"
          }`}
        >
          {PROGRAM_STATUS_LABEL[program.status]}
        </span>
      </div>
      {program.description && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{program.description}</p>}

      {details.length > 0 && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-rule pt-4 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {program.fee && <p className="mt-2 text-xs text-muted">수강료는 변동될 수 있으니 확정은 대표에게 문의해 주세요.</p>}

      {!isActive && (
        <p className="mt-4 text-sm text-ink">아직 개발 예정인 프로그램입니다. 일정은 아래 연락처로 문의해 주세요.</p>
      )}

      {showBooking && (
        <a
          href={program.booking_url!}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-1.5 bg-navy px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          네이버 예약 <span aria-hidden>↗</span>
        </a>
      )}
    </li>
  );
}
