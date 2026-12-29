import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> }) {
  const query = await searchParams;
  const supabase = await createClient();
  const { data: posts } = await supabase.from("posts").select("id,title,slug,status,updated_at").order("updated_at", { ascending: false });
  return <main className="mx-auto min-h-screen max-w-6xl px-6 py-8 sm:px-10">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sand)] pb-5"><Link className="font-serif text-2xl" href="/admin">uncompiled. <span className="font-sans text-sm text-[var(--stone)]">/ posts</span></Link><div className="flex items-center gap-3"><ThemeToggle /><Link className="bg-[var(--olive)] px-4 py-3 text-sm text-white" href="/admin/posts/new">New post +</Link></div></header>
    <section className="py-10"><p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Content management</p><h1 className="mt-2 font-serif text-4xl">Your posts</h1>
      {query.saved && <p className="mt-5 border border-[var(--sand)] bg-[var(--card)] p-3 text-sm">Post saved.</p>}{query.deleted && <p className="mt-5 border border-[var(--sand)] bg-[var(--card)] p-3 text-sm">Post deleted.</p>}{query.error && <p className="mt-5 text-sm text-red-700">Could not save that post. Check the fields and try again.</p>}
      <div className="mt-8 overflow-x-auto border-t border-[var(--sand)]"><table className="w-full min-w-[38rem] text-left text-sm"><thead className="text-xs text-[var(--stone)]"><tr><th className="py-3 font-normal">Title</th><th className="py-3 font-normal">Status</th><th className="py-3 font-normal">Updated</th><th className="py-3 font-normal">Link</th></tr></thead><tbody>{(posts ?? []).map((post: { id: string; title: string; slug: string; status: string; updated_at: string }) => <tr className="border-t border-[var(--sand)]" key={post.id}><td className="py-4"><Link className="font-serif text-lg" href={`/admin/posts/${post.id}`}>{post.title}</Link></td><td className="py-4 capitalize text-[var(--stone)]">{post.status}</td><td className="py-4 text-[var(--stone)]">{new Date(post.updated_at).toLocaleDateString()}</td><td className="py-4">{post.status === "published" && <Link className="text-[var(--olive)]" href={`/writing/${post.slug}`}>View ↗</Link>}</td></tr>)}</tbody></table>{!posts?.length && <p className="border-t border-[var(--sand)] py-8 text-sm text-[var(--stone)]">Nothing here yet. Create a draft to begin.</p>}</div>
    </section>
  </main>;
}
