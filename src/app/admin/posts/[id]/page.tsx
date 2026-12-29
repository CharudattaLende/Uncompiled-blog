import { notFound } from "next/navigation";
import { AdminPostForm } from "@/components/admin-post-form";
import { createClient } from "@/lib/supabase/server";
import { deletePost } from "@/app/admin/posts/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const [{ data: post }, { data: categories }] = await Promise.all([
    supabase.from("posts").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id,name").order("sort_order"),
  ]);
  if (!post) notFound();
  return <main className="mx-auto max-w-6xl px-6 py-8 sm:px-10">
    <header className="flex items-center justify-between border-b border-[var(--sand)] pb-5"><Link className="font-serif text-2xl" href="/admin">uncompiled.</Link><div className="flex items-center gap-4"><ThemeToggle /><Link className="text-sm text-[var(--stone)]" href="/admin/posts">← All posts</Link></div></header>
    <section className="py-8"><p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Content / Edit</p><h1 className="mb-8 mt-2 font-serif text-4xl">Edit post.</h1>{query.error && <p className="mb-5 text-sm text-red-700">The requested action could not be completed.</p>}<AdminPostForm categories={categories ?? []} post={post} /><form action={deletePost} className="mt-8 border-t border-[var(--sand)] pt-5"><input name="id" type="hidden" value={post.id} /><button className="text-sm text-red-700" type="submit">Delete this post</button></form></section>
  </main>;
}
