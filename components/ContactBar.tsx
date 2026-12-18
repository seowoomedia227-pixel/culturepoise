// 모든 화면 맨 아래에 고정되는 연락 버튼 4개 (전화·문자·이메일·블로그)
import { CONTACTS } from "@/lib/site";

const ITEMS = [
  { label: "전화", href: CONTACTS.tel, icon: PhoneIcon },
  { label: "문자", href: CONTACTS.sms, icon: MessageIcon },
  { label: "이메일", href: CONTACTS.email, icon: MailIcon },
  { label: "블로그", href: CONTACTS.blog, icon: BlogIcon, external: true },
];

export function ContactBar() {
  return (
    <nav aria-label="연락하기" className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper/95 backdrop-blur">
      <ul className="mx-auto grid max-w-2xl grid-cols-4 divide-x divide-rule">
        {ITEMS.map(({ label, href, icon: Icon, external }) => (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex flex-col items-center gap-1 py-3 text-[11px] font-medium tracking-wide text-navy transition hover:bg-paper-deep"
            >
              <Icon />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const iconProps = {
  viewBox: "0 0 24 24",
  className: "size-[18px]",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function PhoneIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 5h16v11H8l-4 4z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function BlogIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 4h14v16H5z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}
