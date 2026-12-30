import { Bookshelf } from "@/components/bookshelf";
import { PageFrame } from "@/components/page-frame";
import { CategoryArchive } from "@/components/category-archive";

export default function BooksPage() {
  return <PageFrame eyebrow="Reading & discoveries" title="The reading room"><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">Books, ideas and interesting discoveries, along with the takeaways that stayed with me.</p><Bookshelf /><h2 className="mt-10 font-serif text-2xl">Reading notes</h2><CategoryArchive slug="reading" /></PageFrame>;
}
