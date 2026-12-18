// 분야 상세: local
import { FieldPage, fieldMetadata } from "@/components/FieldPage";

export const generateMetadata = () => fieldMetadata("local");

export default function Page() {
  return <FieldPage fieldKey="local" />;
}
