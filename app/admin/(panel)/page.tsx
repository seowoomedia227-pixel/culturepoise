// 관리자: 프로그램 관리 (추가·수정·삭제, 공개등급·운영 상태·예약 링크 지정)
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { FIELD_KEYS, FIELD_NAMES, PROGRAM_STATUS_LABEL } from "@/lib/site";
import { deleteProgram, saveProgram } from "@/app/admin/actions";
import { ActionForm, DeleteButton } from "@/components/admin/ActionForm";
import {
  FieldSelect,
  StatusSelect,
  TextArea,
  TextInput,
  VisibilitySelect,
  VisibilityTag,
} from "@/components/admin/Fields";
import { AdminLoading } from "@/components/admin/Loading";
import { formatDate } from "@/lib/admin/format";

export const metadata: Metadata = { title: "프로그램 관리" };

type ProgramRow = {
  id: string;
  field_key: (typeof FIELD_KEYS)[number];
  name: string;
  description: string;
  target: string | null;
  capacity: string | null;
  duration: string | null;
  fee: string | null;
  status: "active" | "planned";
  visibility: "public" | "admin";
  booking_url: string | null;
  sort_order: number;
  updated_at: string;
};

export default function ProgramsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProgramsEditor />
    </Suspense>
  );
}

async function ProgramsEditor() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("programs")
    .select("id, field_key, name, description, target, capacity, duration, fee, status, visibility, booking_url, sort_order, updated_at")
    .order("sort_order")
    .order("name")
    .order("id");
  if (error) return <p className="text-sm text-clay-deep">프로그램을 불러오지 못했어요. 새로고침해 주세요.</p>;
  const programs = (data ?? []) as ProgramRow[];

  return (
    <div className="space-y-10">
      <details className="border border-rule bg-white/70 p-5">
        <summary className="cursor-pointer font-serif text-lg font-bold text-navy">+ 새 프로그램 추가</summary>
        <ActionForm action={saveProgram} submitLabel="추가" resetOnSuccess className="mt-5">
          <ProgramFields />
        </ActionForm>
      </details>

      {FIELD_KEYS.map((key) => {
        const list = programs.filter((p) => p.field_key === key);
        return (
          <section key={key}>
            <h2 className="border-b border-rule pb-2 font-serif text-lg font-bold text-ink">
              {FIELD_NAMES[key]} <span className="text-sm font-normal text-muted">({list.length})</span>
            </h2>
            {list.length === 0 ? (
              <p className="py-4 text-sm text-muted">등록된 프로그램이 없어요.</p>
            ) : (
              <ul className="divide-y divide-rule">
                {list.map((program) => (
                  <li key={program.id}>
                    <details className="py-4">
                      <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{program.name}</span>
                        <span className="text-xs text-muted">{PROGRAM_STATUS_LABEL[program.status]}</span>
                        <VisibilityTag visibility={program.visibility} />
                        <span className="ml-auto text-xs text-muted">최종 수정 {formatDate(program.updated_at)}</span>
                        {program.booking_url && <span className="text-xs text-forest-deep">예약 링크 있음</span>}
                      </summary>
                      <div className="mt-4 space-y-4">
                        <ActionForm action={saveProgram}>
                          <input type="hidden" name="id" value={program.id} />
                          <ProgramFields program={program} />
                        </ActionForm>
                        <DeleteButton action={deleteProgram} id={program.id} label={program.name} />
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function ProgramFields({ program }: { program?: ProgramRow }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldSelect defaultValue={program?.field_key} />
        <TextInput name="name" label="프로그램 이름" defaultValue={program?.name} required />
      </div>
      <TextArea name="description" label="설명" defaultValue={program?.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput name="target" label="대상" defaultValue={program?.target} placeholder="예: 초등학생, 성인" />
        <TextInput name="capacity" label="인원" defaultValue={program?.capacity} placeholder="예: 10~20명" />
        <TextInput name="duration" label="소요 시간" defaultValue={program?.duration} placeholder="예: 2시간" />
        <TextInput name="fee" label="수강료" defaultValue={program?.fee} placeholder="예: 1인 25,000원" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatusSelect defaultValue={program?.status} />
        <VisibilitySelect defaultValue={program?.visibility} />
      </div>
      <TextInput
        name="booking_url"
        label="네이버 예약 링크"
        type="url"
        defaultValue={program?.booking_url}
        placeholder="https://booking.naver.com/..."
      />
      <p className="-mt-2 text-xs text-muted">
        &lsquo;운영 중&rsquo;이고 예약 링크가 있을 때만 방문자 화면에 &lsquo;네이버 예약&rsquo; 버튼이 보여요.
      </p>
      <TextInput name="sort_order" label="보이는 순서 (작은 수가 먼저)" type="number" defaultValue={program?.sort_order ?? 0} />
    </>
  );
}
