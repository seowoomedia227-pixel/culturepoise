// 분야 상세 화면: 분야 소개, 이력·저서, 프로그램(운영 중 / 개발 예정, 예약 링크)
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFieldDetail, type Program } from "@/lib/data/public";
import { FIELD_KEYS, FIELD_STYLE, PROGRAM_STATUS_LABEL, isFieldKey } from "@/lib/site";
import { FieldIcon } from "@/components/FieldIcon";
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
    <div className="space-y-6">
      <Link href="/" className="inline-block text-sm text-zinc-500 hover:text-zinc-700">
        ← 활동 분야 전체 보기
      </Link>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white shadow-sm" aria-label="불러오는 중" />}>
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
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <span className={`grid size-12 place-items-center rounded-xl ${style.tile}`}>
          <FieldIcon fieldKey={field.key} className={`size-6 ${style.accent}`} />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-[#1f2a5c]">{field.name}</h1>
        <p className="mt-2 font-medium text-zinc-700">{field.summary}</p>
        {field.intro && <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">{field.intro}</p>}
      </section>

      {records.length > 0 && (
        <section aria-labelledby="records-title">
          <h2 id="records-title" className="mb-3 text-lg font-bold text-[#1f2a5c]">
            이력
          </h2>
          <ul className="divide-y divide-zinc-100 rounded-2xl bg-white shadow-sm">
            {records.map((record) => (
              <li key={record.id} className="p-5">
                <p className="font-semibold text-zinc-800">{record.title}</p>
                {record.detail && <p className="mt-1 text-sm leading-relaxed text-zinc-600">{record.detail}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="programs-title">
        <h2 id="programs-title" className="mb-3 text-lg font-bold text-[#1f2a5c]">
          프로그램
        </h2>
        {programs.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-sm text-zinc-600 shadow-sm">
            등록된 프로그램이 아직 없습니다. 궁금한 점은 아래 연락처로 문의해 주세요.
          </p>
        ) : (
          <ul className="space-y-3">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </ul>
        )}
      </section>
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
    <li className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-zinc-800">{program.name}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isActive ? "bg-[#dff3ea] text-[#2f7d57]" : "bg-[#fff4d6] text-[#8a5a00]"
          }`}
        >
          {PROGRAM_STATUS_LABEL[program.status]}
        </span>
      </div>
      {program.description && <p className="mt-2 text-sm leading-relaxed text-zinc-600">{program.description}</p>}

      {details.length > 0 && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-zinc-500">{label}</dt>
              <dd className="text-zinc-800">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {program.fee && (
        <p className="mt-2 text-xs text-zinc-500">수강료는 변동될 수 있으니 확정은 대표에게 문의해 주세요.</p>
      )}

      {!isActive && (
        <p className="mt-3 text-sm text-zinc-600">아직 개발 예정인 프로그램입니다. 일정은 아래 연락처로 문의해 주세요.</p>
      )}

      {showBooking && (
        <a
          href={program.booking_url!}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#03c75a] px-4 py-2 text-sm font-semibold text-white hover:brightness-95"
        >
          네이버 예약
          <span aria-hidden>↗</span>
        </a>
      )}
    </li>
  );
}
