// 관리자 양식에서 반복해서 쓰는 입력 칸들
import { FIELD_KEYS, PROGRAM_STATUS_LABEL } from "@/lib/site";
import { inputClass, labelClass } from "@/components/admin/styles";

export const FIELD_LABEL = {
  publishing: "도서출판·출판기획",
  craft: "공예·문화예술교육",
  local: "로컬굿즈·로컬콘텐츠 기획",
  ai: "AI 융합 콘텐츠",
} as const;

export function TextInput({
  name,
  label,
  defaultValue,
  required,
  placeholder,
  type = "text",
}: {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  required?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>
        {label}
        {required && <span className="text-clay"> *</span>}
      </span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        placeholder={placeholder}
        className={inputClass}
      />
    </label>
  );
}

export function TextArea({
  name,
  label,
  defaultValue,
  rows = 3,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <textarea name={name} rows={rows} defaultValue={defaultValue ?? ""} className={inputClass} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function FieldSelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>분야</span>
      <select name="field_key" defaultValue={defaultValue ?? "publishing"} className={inputClass}>
        {FIELD_KEYS.map((key) => (
          <option key={key} value={key}>
            {FIELD_LABEL[key]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function VisibilitySelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>공개등급</span>
      <select name="visibility" defaultValue={defaultValue ?? "admin"} className={inputClass}>
        <option value="public">방문자 공개 (화면과 AI 답변에 보임)</option>
        <option value="admin">관리자 전용 (방문자에게 안 보임)</option>
      </select>
    </label>
  );
}

export function StatusSelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>운영 상태</span>
      <select name="status" defaultValue={defaultValue ?? "planned"} className={inputClass}>
        <option value="active">{PROGRAM_STATUS_LABEL.active}</option>
        <option value="planned">{PROGRAM_STATUS_LABEL.planned}</option>
      </select>
    </label>
  );
}

export function VisibilityTag({ visibility }: { visibility: string }) {
  return visibility === "public" ? (
    <span className="border border-forest/50 px-1.5 py-0.5 text-[11px] font-semibold text-forest">공개</span>
  ) : (
    <span className="border border-muted/50 px-1.5 py-0.5 text-[11px] font-semibold text-muted">관리자 전용</span>
  );
}
