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
    <section className="py-8"><p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Content / New</p><h1 className="mb-8 mt-2 font-serif text-4xl">Write a post.</h1>{query.error && <p className="mb-5 text-sm text-red-700">Save failed. Check that the slug uses lowercase letters, numbers and hyphens.</p>}<AdminPostForm categories={categories ?? []} /></section>
  </main>;
}
