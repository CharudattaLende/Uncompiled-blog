import { PageFrame } from "@/components/page-frame";
import { articles } from "@/lib/journal";
import { Articles, Pages } from "@/components/feed";
export const metadata = {
  title: "Writing — Uncompiled",
  description: "Essays, projects and engineering notes by Charudatta Lende.",
  openGraph: { title: "Writing — Uncompiled", url: "/writing" },
};
export default async function Writing({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = Math.max(
    1,
    Math.min(10000, parseInt((await searchParams).page || "1") || 1),
  );
  const posts = await articles(11, { page });
  return (
    <PageFrame title="Writing" eyebrow="Essays and engineering notes">
      <Articles posts={posts.slice(0, 10)} />
      <Pages path="/writing" page={page} next={posts.length > 10} />
    </PageFrame>
  );
}
