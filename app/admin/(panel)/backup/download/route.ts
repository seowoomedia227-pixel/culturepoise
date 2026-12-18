// 백업 파일 내려받기 (관리자만). 브라우저가 JSON 파일로 저장한다.
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { backupFileName, buildBackup } from "@/lib/admin/backup";

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ message: "관리자 로그인이 필요합니다." }, { status: 401 });

  try {
    const backup = await buildBackup(admin.supabase);
    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${backupFileName()}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ message: "백업 파일을 만들지 못했습니다." }, { status: 500 });
  }
}
