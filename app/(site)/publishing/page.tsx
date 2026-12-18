// 분야 상세: publishing
import { FieldPage, fieldMetadata } from "@/components/FieldPage";

export const generateMetadata = () => fieldMetadata("publishing");

export default function Page() {
  return <FieldPage fieldKey="publishing" />;
}
