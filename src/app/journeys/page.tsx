import { PageFrame } from "@/components/page-frame";
import { CategoryArchive } from "@/components/category-archive";

export default function JourneysPage() {
  return <PageFrame eyebrow="Life beyond code" title="Journeys"><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">Travel diaries, photographs, college memories and experiences outside engineering.</p><CategoryArchive slug="life" /></PageFrame>;
}
