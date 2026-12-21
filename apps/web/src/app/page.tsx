import { EditorialShell } from "@/components/EditorialShell";
import { loadSignalContent } from "@/lib/content";

export const revalidate = 300;

export default async function HomePage() {
  const bundle = await loadSignalContent();
  return <EditorialShell bundle={bundle} />;
}
