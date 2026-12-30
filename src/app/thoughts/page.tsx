import { PageFrame } from "@/components/page-frame";
import { Thoughts, Pages } from "@/components/feed";
import { updates } from "@/lib/journal";
import Link from "next/link";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Thoughts — Uncompiled",
  description: "Short observations by Charudatta Lende.",
  openGraph: { title: "Thoughts — Uncompiled", url: "/thoughts" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; page?: string }>;
}) {
  const { id, page: raw } = await searchParams;
  if (id && !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))
    notFound();
  const page = id ? 1 : Math.max(1, Math.min(10000, parseInt(raw || "1") || 1));
  const items = await updates("thoughts", 11, (page - 1) * 10, id);
  if (id && !items.length) notFound();
  return (
    <PageFrame title={id ? "Thought" : "Thoughts"} eyebrow="Short notes">
      <Thoughts items={items.slice(0, 10)} />
      {id ? (
        <Link href="/thoughts">← All thoughts</Link>
      ) : (
        <Pages path="/thoughts" page={page} next={items.length > 10} />
      )}
    </PageFrame>
  );
}
