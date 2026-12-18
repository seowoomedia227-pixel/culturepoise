// 관리자: 이력·저서 관리
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { FIELD_KEYS, FIELD_NAMES } from "@/lib/site";
import { deleteRecord, saveRecord } from "@/app/admin/actions";
import { ActionForm, DeleteButton } from "@/components/admin/ActionForm";
import { FieldSelect, TextArea, TextInput, VisibilitySelect, VisibilityTag } from "@/components/admin/Fields";
import { AdminLoading } from "@/components/admin/Loading";
import { formatDate } from "@/lib/admin/format";

export const metadata: Metadata = { title: "이력·저서 관리" };

type RecordRow = {
  id: string;
  field_key: (typeof FIELD_KEYS)[number];
  title: string;
  detail: string;
  visibility: "public" | "admin";
  sort_order: number;
  updated_at: string;
};

export default function RecordsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <RecordsEditor />
    </Suspense>
  );
}

async function RecordsEditor() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("records")
    .select("id, field_key, title, detail, visibility, sort_order, updated_at")
    .order("sort_order")
    .order("title")
    .order("id");
  if (error) return <p className="text-sm text-clay-deep">이력을 불러오지 못했어요. 새로고침해 주세요.</p>;
  const records = (data ?? []) as RecordRow[];

  return (
    <div className="space-y-10">
      <details className="border border-rule bg-white/70 p-5">
        <summary className="cursor-pointer font-serif text-lg font-bold text-navy">+ 새 이력·저서 추가</summary>
        <ActionForm action={saveRecord} submitLabel="추가" resetOnSuccess className="mt-5">
          <RecordFields />
        </ActionForm>
      </details>

      {FIELD_KEYS.map((key) => {
        const list = records.filter((r) => r.field_key === key);
        return (
          <section key={key}>
            <h2 className="border-b border-rule pb-2 font-serif text-lg font-bold text-ink">
              {FIELD_NAMES[key]} <span className="text-sm font-normal text-muted">({list.length})</span>
            </h2>
            {list.length === 0 ? (
              <p className="py-4 text-sm text-muted">등록된 이력이 없어요.</p>
            ) : (
              <ul className="divide-y divide-rule">
                {list.map((record) => (
                  <li key={record.id}>
                    <details className="py-4">
                      <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{record.title}</span>
                        <VisibilityTag visibility={record.visibility} />
                        <span className="ml-auto text-xs text-muted">최종 수정 {formatDate(record.updated_at)}</span>
                      </summary>
                      <div className="mt-4 space-y-4">
                        <ActionForm action={saveRecord}>
                          <input type="hidden" name="id" value={record.id} />
                          <RecordFields record={record} />
                        </ActionForm>
                        <DeleteButton action={deleteRecord} id={record.id} label={record.title} />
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

function RecordFields({ record }: { record?: RecordRow }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldSelect defaultValue={record?.field_key} />
        <VisibilitySelect defaultValue={record?.visibility} />
      </div>
      <TextInput name="title" label="제목" defaultValue={record?.title} required />
      <TextArea name="detail" label="설명" defaultValue={record?.detail} />
      <TextInput name="sort_order" label="보이는 순서 (작은 수가 먼저)" type="number" defaultValue={record?.sort_order ?? 0} />
    </>
  );
}
