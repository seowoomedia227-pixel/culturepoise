// 분야 상세: ai
import { FieldPage, fieldMetadata } from "@/components/FieldPage";

export const generateMetadata = () => fieldMetadata("ai");

export default function Page() {
  return <FieldPage fieldKey="ai" />;
}
