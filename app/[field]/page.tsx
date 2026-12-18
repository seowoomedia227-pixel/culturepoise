// 분야 상세 화면: 잡지 기사처럼 — 번호·분야 이름, 소개, 이력, 프로그램(운영 중 / 개발 예정, 예약 링크)
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFieldDetail, type Program } from "@/lib/data/public";
import { FIELD_KEYS, FIELD_STYLE, PROGRAM_STATUS_LABEL, isFieldKey, type FieldKey } from "@/lib/site";
import { canBook } from "@/lib/programs";

export function generateStaticParams() {
  return FIELD_KEYS.map((field) => ({ field }));
}

export async function generateMetadata({ params }: PageProps<"/[field]">): Promise<Metadata> {
  const { field } = await params;
  if (!isFieldKey(field)) return {};
  const detail = await getFieldDetail(field);
  return detail ? { title: detail.field.name, description: detail.field.summary } : {};
}

// 화면 틀(뒤로 가기 링크)은 바로 보여 주고, 주소에 따라 달라지는 분야 내용은 Suspense 안에서 불러온다
// (이 버전 Next.js의 '즉시 이동' 규칙: params는 Suspense 안에서 읽어야 한다)
export default function FieldPage({ params }: PageProps<"/[field]">) {
  return (
    <div className="space-y-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs tracking-wide text-muted hover:text-ink">
        <span aria-hidden>←</span> 활동 분야 목차
      </Link>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper-deep" aria-label="불러오는 중" />}>
        <FieldDetail params={params} />
      </Suspense>
    </div>
  );
}

async function FieldDetail({ params }: { params: PageProps<"/[field]">["params"] }) {
  const { field: key } = await params;
  if (!isFieldKey(key)) notFound();
  const detail = await getFieldDetail(key);
  if (!detail) notFound();
  const { field, programs, records } = detail;
  const style = FIELD_STYLE[field.key];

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
        <p className="mt-4 font-serif text-lg leading-relaxed text-ink">{field.summary}</p>
        {field.intro && (
          <p className={`mt-6 border-l-2 pl-4 text-[15px] leading-[1.9] text-muted ${borderColor(field.key)}`}>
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
                {record.detail && <p className="mt-1.5 text-sm leading-relaxed text-muted">{record.detail}</p>}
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

      <NextField current={field.key} />
    </article>
  );
}

// 글 끝의 '다음 분야' 링크: 잡지를 넘기듯 네 분야를 차례로 둘러볼 수 있게 한다
const FIELD_NAMES: Record<FieldKey, string> = {
  publishing: "도서출판·출판기획",
  craft: "공예·문화예술교육",
  local: "로컬굿즈·로컬콘텐츠 기획",
  ai: "AI 융합 콘텐츠",
};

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
            isActive ? "border-forest/50 text-forest" : "border-clay/50 text-clay"
          }`}
        >
          {PROGRAM_STATUS_LABEL[program.status]}
        </span>
      </div>
      {program.description && <p className="mt-2 text-sm leading-relaxed text-muted">{program.description}</p>}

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
