// 관리자: 백업 내려받기 안내
import type { Metadata } from "next";
import { primaryButtonClass } from "@/components/admin/styles";

export const metadata: Metadata = { title: "백업" };

export default function BackupPage() {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="font-serif text-lg font-bold text-ink">자료 백업 내려받기</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          프로그램, 이력·저서, 소개 문구, AI 설정을 파일 하나(JSON)로 내려받아요. 로그인 정보와 비밀 키는 들어가지
          않아요. 자료를 크게 고치기 전과 한 달에 한 번쯤 내려받아 안전한 곳에 보관해 주세요.
        </p>
      </div>
      {/* 파일 내려받기라서 화면 이동용 Link가 아닌 일반 링크를 쓴다 */}
      <a href="/admin/backup/download" download className={primaryButtonClass}>
        백업 파일 내려받기
      </a>
      <p className="border-l-2 border-mustard pl-4 text-sm leading-relaxed text-muted">
        복구는 화면에서 하지 않아요. 자료가 잘못되었을 때는 백업 파일을 가지고 개발 담당에게 요청하면, 프로젝트의
        BACKUP.md에 적힌 순서대로 되돌려요.
      </p>
    </div>
  );
}
