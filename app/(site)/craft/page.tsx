// 분야 상세: craft
import { FieldPage, fieldMetadata } from "@/components/FieldPage";

export const generateMetadata = () => fieldMetadata("craft");

export default function Page() {
  return <FieldPage fieldKey="craft" />;
}
