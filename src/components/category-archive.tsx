import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export async function CategoryArchive({ slug }: { slug: string }) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return <p className="mt-12 border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">Connect Supabase to show published entries here.</p>;
  const supabase = await createClient();
  const { data: category } = await supabase.from("categories").select("id").eq("slug", slug).maybeSingle();
  if (!category) return <p className="mt-12 border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">No category has been set up for this section yet.</p>;
  const { data: posts } = await supabase.from("posts").select("id,title,slug,excerpt,published_at").eq("category_id", category.id).eq("status", "published").order("published_at", { ascending: false });
  return <div className="mt-12">{(posts ?? []).map((post: { id: string; title: string; slug: string; excerpt: string; published_at: string }) => <article className="grid gap-2 border-t border-[var(--sand)] py-6 sm:grid-cols-[10rem_1fr]" key={post.id}><p className="pt-1 text-xs text-[var(--stone)]">{post.published_at ? new Date(post.published_at).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" }) : ""}</p><div><h2 className="font-serif text-2xl"><Link href={`/writing/${post.slug}`}>{post.title}</Link></h2>{post.excerpt && <p className="mt-2 max-w-2xl leading-7 text-[var(--stone)]">{post.excerpt}</p>}</div></article>)}{!posts?.length && <p className="border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">Nothing published here yet.</p>}</div>;
}
