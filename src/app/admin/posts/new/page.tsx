import { AdminPostForm } from "@/components/admin-post-form";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("id,name").order("sort_order");
  return <main className="mx-auto max-w-6xl px-6 py-8 sm:px-10">
    <header className="flex items-center justify-between border-b border-[var(--sand)] pb-5"><Link className="font-serif text-2xl" href="/admin">uncompiled.</Link><div className="flex items-center gap-4"><ThemeToggle /><Link className="text-sm text-[var(--stone)]" href="/admin/posts">← All posts</Link></div></header>
    <section className="py-8"><p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Content / New</p><h1 className="mb-8 mt-2 font-serif text-4xl">Write a post.</h1>
      {query.error === "slug" && <p className="mb-5 text-sm text-red-700">Add a title so a valid slug can be generated.</p>}
      {query.error === "duplicate-slug" && <p className="mb-5 text-sm text-red-700">That URL slug is already in use. Edit the slug and save again.</p>}
      {query.error === "permission" && <p className="mb-5 text-sm text-red-700">Your owner session could not save this post. Sign out and sign in again, then retry.</p>}
      {query.error === "save" && <p className="mb-5 text-sm text-red-700">The database could not save this post. I’ve recorded the specific error in the local development server log.</p>}
      {query.error === "invalid" && <p className="mb-5 text-sm text-red-700">Some post fields are invalid. Check the title, category, content, and optional image or SEO fields.</p>}
      {query.error === "content" && <p className="mb-5 text-sm text-red-700">The post content could not be read. Re-enter it and try again.</p>}
      <AdminPostForm categories={categories ?? []} /></section>
  </main>;
}
