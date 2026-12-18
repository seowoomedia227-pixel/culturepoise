// 활동 분야별 아이콘 (명함의 책·팔레트·위치·검색 아이콘 느낌을 따른다)
import type { FieldKey } from "@/lib/site";

export function FieldIcon({ fieldKey, className }: { fieldKey: FieldKey; className?: string }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, className, "aria-hidden": true };
  switch (fieldKey) {
    case "publishing":
      return (
        <svg {...common}>
          <path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z" />
          <path d="M12 6v13.5" />
        </svg>
      );
    case "craft":
      return (
        <svg {...common}>
          <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15.5 15H18a3 3 0 0 0 3-3c0-5-4-9-9-9z" />
          <circle cx="7.5" cy="11" r="1" />
          <circle cx="10" cy="7" r="1" />
          <circle cx="15" cy="7.5" r="1" />
        </svg>
      );
    case "local":
      return (
        <svg {...common}>
          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      );
    case "ai":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.3-4.3" />
          <path d="M11 8v6M8 11h6" />
        </svg>
      );
  }
}
