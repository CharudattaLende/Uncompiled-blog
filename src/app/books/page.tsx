import { PageFrame } from "@/components/page-frame";
import { CategoryArchive } from "@/components/category-archive";

export default function BooksPage() {
  return <PageFrame eyebrow="Reading & discoveries" title="The reading room"><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">Books, ideas and interesting discoveries, along with the takeaways that stayed with me.</p><CategoryArchive slug="reading" /></PageFrame>;
}
