// 관리자: 소개 문구 관리 (첫 화면 문구, 대표 숫자, 분야별 한 줄 소개·소개글)
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { saveField, saveSiteContent } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { TextArea, TextInput, VisibilitySelect, VisibilityTag } from "@/components/admin/Fields";
import { AdminLoading } from "@/components/admin/Loading";
import { SITE_CONTENT_KEYS, type SiteContentKey } from "@/lib/admin/validate";

export const metadata: Metadata = { title: "소개 문구 관리" };

const CONTENT_LABEL: Record<SiteContentKey, { label: string; hint?: string; rows: number }> = {
  tagline: { label: "첫 화면 큰 제목", rows: 2 },
  intro: { label: "첫 화면 소개글", rows: 4 },
  representative: { label: "대표 소개 한 줄", rows: 2 },
  highlights: {
    label: "대표 숫자 띠",
    hint: "한 줄에 하나씩 '숫자|설명' 형식으로 적어 주세요. 예: 30여 권|저서",
    rows: 4,
  },
  quote: {
    label: "첫 화면 인용문",
    hint: "소개글에 있는 문장을 그대로 적어 주세요. 비워 두면 인용문이 보이지 않아요.",
    rows: 2,
  },
};

export default function ContentPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ContentEditor />
    </Suspense>
  );
}

async function ContentEditor() {
  const { supabase } = await requireAdmin();
  const [content, fields] = await Promise.all([
    supabase.from("site_content").select("key, value, visibility"),
    supabase.from("fields").select("key, name, summary, intro").order("sort_order"),
  ]);
  if (content.error || fields.error) {
    return <p className="text-sm text-clay-deep">소개 문구를 불러오지 못했어요. 새로고침해 주세요.</p>;
  }
  const byKey = new Map((content.data ?? []).map((row) => [row.key as string, row]));

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <h2 className="border-b border-rule pb-2 font-serif text-lg font-bold text-ink">첫 화면</h2>
        {SITE_CONTENT_KEYS.map((key) => {
          const row = byKey.get(key);
          const meta = CONTENT_LABEL[key];
          return (
            <ActionForm key={key} action={saveSiteContent} className="border-b border-rule pb-6">
              <input type="hidden" name="key" value={key} />
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink">{meta.label}</span>
                <VisibilityTag visibility={row?.visibility ?? "admin"} />
              </div>
              <TextArea name="value" label="내용" defaultValue={row?.value} rows={meta.rows} hint={meta.hint} />
              <VisibilitySelect defaultValue={row?.visibility} />
            </ActionForm>
          );
        })}
      </section>

      <section className="space-y-6">
        <h2 className="border-b border-rule pb-2 font-serif text-lg font-bold text-ink">활동 분야 소개</h2>
        <p className="text-xs text-muted">분야 이름과 4개 분야 구성은 고정이에요. 한 줄 소개와 소개글만 고칠 수 있어요.</p>
        {(fields.data ?? []).map((field) => (
          <ActionForm key={field.key} action={saveField} className="border-b border-rule pb-6">
            <input type="hidden" name="field_key" value={field.key} />
            <p className="font-semibold text-ink">{field.name}</p>
            <TextInput name="summary" label="한 줄 소개" defaultValue={field.summary} required />
            <TextArea name="intro" label="소개글" defaultValue={field.intro} rows={4} />
          </ActionForm>
        ))}
      </section>
    </div>
  );
}
