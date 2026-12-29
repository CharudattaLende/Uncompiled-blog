import { PageFrame } from "@/components/page-frame";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function WritingPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return <PageFrame eyebrow="The journal" title="Writing"><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">Thoughts, experiments, lessons and experiences. Published entries will appear here.</p><div className="mt-12 border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">The archive is ready for its first published story.</div></PageFrame>;
  }
  const supabase = await createClient();
  const { data: posts } = await supabase.from("posts").select("id,title,slug,excerpt,published_at,categories(name,slug)").eq("status", "published").order("published_at", { ascending: false });
  return <PageFrame eyebrow="The journal" title="Writing"><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">Thoughts, experiments, lessons and experiences, gathered along the way.</p>
    <div className="mt-12">{(posts ?? []).map((post: { id: string; title: string; slug: string; excerpt: string; published_at: string; categories: { name: string } | { name: string }[] | null }) => <article className="grid gap-2 border-t border-[var(--sand)] py-6 sm:grid-cols-[10rem_1fr]" key={post.id}><p className="pt-1 text-xs text-[var(--stone)]">{post.published_at ? new Date(post.published_at).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" }) : ""}</p><div><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--stone)]">{Array.isArray(post.categories) ? post.categories[0]?.name : post.categories?.name}</p><h2 className="mt-2 font-serif text-2xl"><Link href={`/writing/${post.slug}`}>{post.title}</Link></h2>{post.excerpt && <p className="mt-2 max-w-2xl leading-7 text-[var(--stone)]">{post.excerpt}</p>}</div></article>)}</div>
    {!posts?.length && <p className="mt-8 border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">The archive is ready for its first published story.</p>}
  </PageFrame>;
}
